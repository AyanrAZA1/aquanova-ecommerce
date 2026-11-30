package com.ecommerce.project.Repositories;

import com.google.cloud.firestore.CollectionReference;
import com.google.cloud.firestore.DocumentReference;
import com.google.cloud.firestore.DocumentSnapshot;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.Query;
import com.google.cloud.firestore.QueryDocumentSnapshot;
import com.google.cloud.firestore.SetOptions;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static com.ecommerce.project.utils.FirestoreUtils.await;

/**
 * Plays the role JpaRepository played in the old project: one generic data-access
 * class, with one small subclass per collection. Services never touch Firestore directly.
 */
public abstract class FirestoreRepository<T> {

    protected final Firestore firestore;
    private final String collectionName;
    private final Class<T> type;

    protected FirestoreRepository(Firestore firestore, String collectionName, Class<T> type) {
        this.firestore = firestore;
        this.collectionName = collectionName;
        this.type = type;
    }

    public CollectionReference collection() {
        return firestore.collection(collectionName);
    }

    public DocumentReference document(String id) {
        return collection().document(id);
    }

    public Optional<T> findById(String id) {
        if (id == null || id.isBlank()) {
            return Optional.empty();
        }
        DocumentSnapshot snapshot = await(document(id).get());
        return snapshot.exists() ? Optional.ofNullable(snapshot.toObject(type)) : Optional.empty();
    }

    public List<T> findAll() {
        return toList(await(collection().get()).getDocuments());
    }

    public List<T> findByField(String field, Object value) {
        return toList(await(collection().whereEqualTo(field, value).get()).getDocuments());
    }

    public List<T> query(Query query) {
        return toList(await(query.get()).getDocuments());
    }

    /** A fresh auto-generated document id (nothing is written yet). */
    public String newId() {
        return collection().document().getId();
    }

    /** Creates a document with an auto-generated id and returns that id. */
    public String create(T entity) {
        DocumentReference ref = collection().document();
        await(ref.set(entity));
        return ref.getId();
    }

    /** Creates or fully replaces a document with a known id. */
    public void save(String id, T entity) {
        await(document(id).set(entity));
    }

    /** Partial update - only the given fields change. */
    public void update(String id, Map<String, Object> fields) {
        await(document(id).set(fields, SetOptions.merge()));
    }

    public void delete(String id) {
        await(document(id).delete());
    }

    public boolean exists(String id) {
        return await(document(id).get()).exists();
    }

    protected List<T> toList(List<QueryDocumentSnapshot> documents) {
        return documents.stream().map(doc -> doc.toObject(type)).toList();
    }
}
