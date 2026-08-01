import { useEffect, useState } from "react";
import {
  getAllDestinations,
  createDestination,
  updateDestination,
  deleteDestination,
} from "../../api/destinations";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import ImageUploadField from "../../components/ui/ImageUploadField";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

const CATEGORIES = ["beach", "mountain", "historical", "adventure", "wildlife", "city"];
const EMPTY_FORM = { name: "", description: "", location: "", category: "beach", imageUrl: "" };

function AdminDestinations() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAllDestinations();
      setDestinations(res.data.destinations);
    } catch {
      setError("Failed to load destinations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      await load();
    })();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setImageUploading(false);
    setModalOpen(true);
  };

  const openEdit = (dest) => {
    setEditingId(dest._id);
    setForm({
      name: dest.name,
      description: dest.description,
      location: dest.location,
      category: dest.category,
      imageUrl: dest.imageUrl || "",
    });
    setFormError("");
    setImageUploading(false);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (imageUploading) {
      setFormError("Please wait for the image upload to finish before saving.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateDestination(editingId, form);
      } else {
        await createDestination(form);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not save destination");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteDestination(deleteTarget);
      setDeleteTarget(null);
      await load();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Destinations</h1>
          <p>Manage the destinations shown to travelers</p>
        </div>
        <Button onClick={openCreate}>+ New Destination</Button>
      </div>

      {loading ? (
        <Spinner label="Loading destinations..." />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : destinations.length === 0 ? (
        <EmptyState
          title="No destinations yet"
          message="Create your first destination to get started."
          action={<Button onClick={openCreate}>+ New Destination</Button>}
        />
      ) : (
        <Card className="table-card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Location</th>
                  <th>Category</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {destinations.map((dest) => (
                  <tr key={dest._id}>
                    <td>{dest.name}</td>
                    <td>{dest.location}</td>
                    <td style={{ textTransform: "capitalize" }}>{dest.category}</td>
                    <td>{new Date(dest.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="table-actions">
                        <Button size="sm" variant="outline" onClick={() => openEdit(dest)}>
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="danger-outline"
                          onClick={() => setDeleteTarget(dest._id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={modalOpen}
        title={editingId ? "Edit Destination" : "New Destination"}
        onClose={() => setModalOpen(false)}
      >
        <form className="form" onSubmit={handleSubmit}>
          <Alert>{formError}</Alert>
          <div className="form-grid">
            <div className="field field-span-2">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="location">Location</label>
              <input
                id="location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="field-span-2">
              <ImageUploadField
                label="Destination Image"
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
                onUploadingChange={setImageUploading}
              />
            </div>
            <div className="field field-span-2">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="modal-form-actions">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} disabled={imageUploading}>
              {editingId ? "Save Changes" : "Create Destination"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this destination?"
        message="This cannot be undone. Packages linked to it may be affected."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminDestinations;
