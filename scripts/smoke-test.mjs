// End-to-end API smoke test against the local Firebase emulators.
//   1. npx firebase-tools emulators:start --only auth,firestore --project demo-aquanova
//   2. backend: PORT=8090 FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
//               FIREBASE_PROJECT_ID=demo-aquanova ADMIN_EMAILS=admin@aquanova.test java -jar target/*.jar
//   3. node scripts/smoke-test.mjs
const API = process.env.API_URL || 'http://localhost:8090/api';
const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
const run = Date.now().toString(36);
let passed = 0;

function check(cond, label, extra) {
  if (!cond) {
    console.error(`✗ ${label}`, extra ?? '');
    process.exit(1);
  }
  passed++;
  console.log(`✓ ${label}`);
}

async function signUp(email) {
  const res = await fetch(`${AUTH}/accounts:signUp?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'secret123', returnSecureToken: true }),
  });
  return (await res.json()).idToken;
}
async function signIn(email) {
  const res = await fetch(`${AUTH}/accounts:signInWithPassword?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'secret123', returnSecureToken: true }),
  });
  return (await res.json()).idToken;
}
async function call(method, path, token, body) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: res.status, data };
}

// ---------- admin bootstraps the catalog
let admin = await signUp('admin@aquanova.test') || await signIn('admin@aquanova.test');
let r = await call('POST', '/auth/register', admin, { name: 'Store Admin', phone: '9876500000' });
check(r.data?.role === 'ADMIN', 'admin e-mail gets ADMIN role', r.data);
r = await call('POST', '/admin/seed?overwrite=true', admin);
check(r.status === 201 && r.data.categories === 6, `catalog seeded (${r.data?.productsWritten} products)`, r.data);

// ---------- security
r = await call('GET', '/admin/orders', null);
check(r.status === 401, 'no token -> 401 on admin API');
const customerEmail = `customer-${run}@test.com`;
const customer = await signUp(customerEmail);
r = await call('POST', '/auth/register', customer, { name: 'Ravi Kumar', phone: '9812345678' });
check(r.data?.role === 'CUSTOMER', 'new user is CUSTOMER (role not client-controlled)');
r = await call('GET', '/admin/orders', customer);
check(r.status === 403, 'customer -> 403 on admin API');

// ---------- catalog & retail pricing
r = await call('GET', '/public/products?category=ro-purifiers&pageSize=5', customer);
check(r.data.totalElements >= 10 && r.data.content[0].priceType === 'RETAIL', 'catalog returns retail prices for customers');
const wp001 = (await call('GET', '/public/products/WP001', customer)).data;
check(wp001.price === 14999 && wp001.retailPrice == null, 'customer sees retail price, dealer price hidden');
r = await call('GET', '/public/products?keyword=membrane', null);
check(r.data.content.length >= 2, 'keyword search works without login');

// ---------- address + COD order
r = await call('POST', '/addresses', customer, {
  label: 'Home', fullName: 'Ravi Kumar', phone: '9812345678', line1: '12 MG Road', city: 'Pune', state: 'Maharashtra', pincode: '411001', defaultAddress: true,
});
check(r.status === 201 && r.data.addressId, 'address created');
const addressId = r.data.addressId;
r = await call('POST', '/cart/quote', customer, { items: [{ productId: 'WP001', quantity: 1 }, { productId: 'SP010', quantity: 2 }] });
check(r.data.totalAmount === 14999 + 2 * 399 && r.data.deliveryFee === 0, `server quote = ₹${r.data.totalAmount}`);
r = await call('POST', '/orders/checkout', customer, { items: [{ productId: 'WP001', quantity: 1 }, { productId: 'SP010', quantity: 2 }], addressId, paymentMethod: 'COD' });
check(r.status === 201 && r.data.order.status === 'PLACED', `COD order placed ${r.data.order?.orderNumber}`, r.data);
const orderId = r.data.order.orderId;
const after = (await call('GET', '/public/products/WP001', customer)).data;
check(after.stock === wp001.stock - 1, `stock deducted (${wp001.stock} -> ${after.stock})`);
r = await call('GET', '/orders/my', customer);
check(r.data.length === 1 && r.data[0].orderId === orderId, 'order appears in "my orders"');

// ---------- someone else's address cannot be used
const other = await signUp(`other-${run}@test.com`);
await call('POST', '/auth/register', other, { name: 'Other User', phone: '9811111111' });
r = await call('POST', '/orders/checkout', other, { items: [{ productId: 'SP010', quantity: 1 }], addressId, paymentMethod: 'COD' });
check(r.status === 403, "can't order to another user's address");
r = await call('GET', `/orders/${orderId}`, other);
check(r.status === 403, "can't read another user's order");

// ---------- admin manages the order
r = await call('PUT', `/admin/orders/${orderId}/status`, admin, { status: 'DELIVERED' });
check(r.status === 400, 'invalid status jump rejected (PLACED -> DELIVERED)');
r = await call('PUT', `/admin/orders/${orderId}/status`, admin, { status: 'CONFIRMED', note: 'Packing today' });
check(r.data.status === 'CONFIRMED' && r.data.statusHistory.length === 2, 'admin confirms order, history updated');
r = await call('GET', '/notifications', customer);
check(r.data.some((n) => n.title === 'Order confirmed'), 'customer got in-app notification');

// ---------- dealer onboarding & wholesale pricing
const dealerEmail = `dealer-${run}@test.com`;
let dealer = await signUp(dealerEmail);
await call('POST', '/auth/register', dealer, { name: 'Suresh Traders', phone: '9822222222' });
r = await call('POST', '/dealer/applications', dealer, {
  businessName: 'Suresh Water Solutions', phone: '9822222222', city: 'Nagpur', businessAddress: 'Shop 4, Sitabuldi Main Road', gstNumber: '',
});
check(r.status === 201 && r.data.status === 'PENDING', 'dealer application submitted');
const appId = r.data.applicationId;
r = await call('GET', '/public/products/WP001', dealer);
check(r.data.priceType === 'RETAIL', 'pending dealer still sees retail price');
r = await call('PUT', `/admin/dealer-applications/${appId}/approve`, admin, { note: 'Welcome aboard' });
check(r.data.status === 'APPROVED', 'admin approves dealer');
dealer = await signIn(dealerEmail);
r = await call('GET', '/public/products/WP001', dealer);
check(r.data.priceType === 'WHOLESALE' && r.data.price < 14999 && r.data.minOrderQty === 5, `dealer sees wholesale ₹${r.data.price} (min ${r.data.minOrderQty})`);
const dealerAddress = (await call('POST', '/addresses', dealer, {
  label: 'Shop', fullName: 'Suresh', phone: '9822222222', line1: 'Shop 4, Sitabuldi', city: 'Nagpur', state: 'Maharashtra', pincode: '440012', defaultAddress: true,
})).data.addressId;
r = await call('POST', '/orders/checkout', dealer, { items: [{ productId: 'WP001', quantity: 2 }], addressId: dealerAddress, paymentMethod: 'COD' });
check(r.status === 400, 'wholesale order below minimum quantity rejected');
r = await call('POST', '/orders/checkout', dealer, { items: [{ productId: 'WP001', quantity: 5 }, { productId: 'FL003', quantity: 50 }], addressId: dealerAddress, paymentMethod: 'COD' });
check(r.status === 201 && r.data.order.orderType === 'WHOLESALE', `bulk order placed ${r.data.order?.orderNumber} = ₹${r.data.order?.totalAmount}`, r.data);

// ---------- cancellation restocks
const beforeCancel = (await call('GET', '/public/products/WP001', customer)).data.stock;
r = await call('POST', `/orders/${r.data.order.orderId}/cancel`, dealer);
check(r.data.status === 'CANCELLED', 'dealer cancels order');
const afterCancel = (await call('GET', '/public/products/WP001', customer)).data.stock;
check(afterCancel === beforeCancel + 5, `stock restored on cancel (${beforeCancel} -> ${afterCancel})`);

// ---------- service desk
const date = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
r = await call('POST', '/service-bookings', customer, { serviceType: 'INSTALLATION', productName: 'AquaNova Pro RO+UV+UF 8L', preferredDate: date, timeSlot: '9 AM – 12 PM', addressId });
check(r.status === 201 && r.data.status === 'REQUESTED', `service ticket ${r.data.ticketNumber} booked`);
r = await call('PUT', `/admin/service-bookings/${r.data.bookingId}`, admin, { status: 'ASSIGNED', technicianName: 'Amit', technicianPhone: '9800000001' });
check(r.data.status === 'ASSIGNED' && r.data.technicianName === 'Amit', 'admin assigns technician');

// ---------- payments without keys + analytics
r = await call('POST', '/orders/checkout', customer, { items: [{ productId: 'SP010', quantity: 1 }], addressId, paymentMethod: 'RAZORPAY' });
check(r.status === 400 || r.status === 201, `Razorpay checkout responds (${r.status === 201 ? 'keys configured' : 'keys not configured -> clear error'})`);
r = await call('GET', '/admin/analytics', admin);
check(r.data.totalOrders >= 1 && r.data.dealers >= 1 && r.data.openServiceTickets >= 1, `analytics: revenue ₹${r.data.totalRevenue}, ${r.data.totalOrders} orders`);

console.log(`\nAll ${passed} checks passed.`);
