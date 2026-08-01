import { useEffect, useState } from "react";
import { getAllPackages, createPackage, updatePackage, deletePackage } from "../../api/packages";
import { getAllDestinations } from "../../api/destinations";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import ImageUploadField from "../../components/ui/ImageUploadField";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

const EMPTY_FORM = {
  title: "",
  description: "",
  destination: "",
  price: "",
  duration: "",
  maxGroupSize: "",
  imageUrl: "",
};

function AdminPackages() {
  const [packages, setPackages] = useState([]);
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
      const [pkgRes, destRes] = await Promise.all([getAllPackages(), getAllDestinations()]);
      setPackages(pkgRes.data.packages);
      setDestinations(destRes.data.destinations);
    } catch {
      setError("Failed to load packages.");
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
    setForm({ ...EMPTY_FORM, destination: destinations[0]?._id || "" });
    setFormError("");
    setImageUploading(false);
    setModalOpen(true);
  };

  const openEdit = (pkg) => {
    setEditingId(pkg._id);
    setForm({
      title: pkg.title,
      description: pkg.description,
      destination: pkg.destination?._id || "",
      price: pkg.price,
      duration: pkg.duration,
      maxGroupSize: pkg.maxGroupSize,
      imageUrl: pkg.imageUrl || "",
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

    if (!form.destination) {
      setFormError("Please select a destination. Create one first if none exist.");
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      duration: Number(form.duration),
      maxGroupSize: Number(form.maxGroupSize),
    };

    setSaving(true);
    try {
      if (editingId) {
        await updatePackage(editingId, payload);
      } else {
        await createPackage(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not save package");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deletePackage(deleteTarget);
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
          <h1>Packages</h1>
          <p>Manage bookable travel packages</p>
        </div>
        <Button onClick={openCreate} disabled={destinations.length === 0}>
          + New Package
        </Button>
      </div>

      {loading ? (
        <Spinner label="Loading packages..." />
      ) : error ? (
        <Alert>{error}</Alert>
      ) : destinations.length === 0 ? (
        <EmptyState
          title="Create a destination first"
          message="Packages must be linked to a destination. Add one under Destinations."
        />
      ) : packages.length === 0 ? (
        <EmptyState
          title="No packages yet"
          message="Create your first package to get started."
          action={<Button onClick={openCreate}>+ New Package</Button>}
        />
      ) : (
        <Card className="table-card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Destination</th>
                  <th>Price</th>
                  <th>Duration</th>
                  <th>Group Size</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg._id}>
                    <td>{pkg.title}</td>
                    <td>{pkg.destination?.name || "—"}</td>
                    <td>${pkg.price}</td>
                    <td>{pkg.duration} days</td>
                    <td>{pkg.maxGroupSize}</td>
                    <td>
                      <div className="table-actions">
                        <Button size="sm" variant="outline" onClick={() => openEdit(pkg)}>
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="danger-outline"
                          onClick={() => setDeleteTarget(pkg._id)}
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
        title={editingId ? "Edit Package" : "New Package"}
        onClose={() => setModalOpen(false)}
      >
        <form className="form" onSubmit={handleSubmit}>
          <Alert>{formError}</Alert>
          <div className="form-grid">
            <div className="field field-span-2">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="field field-span-2">
              <label htmlFor="destination">Destination</label>
              <select
                id="destination"
                value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
                required
              >
                {destinations.map((dest) => (
                  <option key={dest._id} value={dest._id}>
                    {dest.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="price">Price ($)</label>
              <input
                id="price"
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="duration">Duration (days)</label>
              <input
                id="duration"
                type="number"
                min="1"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="maxGroupSize">Max Group Size</label>
              <input
                id="maxGroupSize"
                type="number"
                min="1"
                value={form.maxGroupSize}
                onChange={(e) => setForm({ ...form, maxGroupSize: e.target.value })}
                required
              />
            </div>
            <div className="field-span-2">
              <ImageUploadField
                label="Package Image"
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
              {editingId ? "Save Changes" : "Create Package"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this package?"
        message="This cannot be undone. Existing bookings will keep referencing this package's ID."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AdminPackages;
