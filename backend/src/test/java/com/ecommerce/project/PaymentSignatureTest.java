package com.ecommerce.project;

import com.ecommerce.project.Service.PaymentServiceimpl;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Plain unit test - no Firebase needed. */
class PaymentSignatureTest {

    @Test
    void acceptsValidSignatureAndRejectsTamperedOne() throws Exception {
        PaymentServiceimpl service = new PaymentServiceimpl();
        ReflectionTestUtils.setField(service, "keyId", "rzp_test_dummy");
        ReflectionTestUtils.setField(service, "keySecret", "test_secret");

        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec("test_secret".getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        String signature = HexFormat.of().formatHex(mac.doFinal("order_1|pay_1".getBytes(StandardCharsets.UTF_8)));

        assertTrue(service.verifySignature("order_1", "pay_1", signature));
        assertFalse(service.verifySignature("order_1", "pay_2", signature));
    }
}
