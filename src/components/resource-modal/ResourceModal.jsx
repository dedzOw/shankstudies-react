import "./ResourceModal.css";
import { useEffect, useRef, useState } from "react";
import ResourceForm from "../resource-form/ResourceForm";

const ResourceModal = (props) => {
    const dialogRef = useRef(null);

    const [editing, setEditing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const dialog = dialogRef.current;

        dialog.showModal();

        return () => dialog.close();
    }, []);

    const closeModal = () => {
        if (!busy) {
            props.onClose();
        }
    };

    const cancelModal = (e) => {
        e.preventDefault();
        closeModal();
    };

    const startEditing = () => {
        setMessage("");
        setEditing(true);
    };

    const cancelDelete = () => {
        setConfirmDelete(false);
        setError("");
    };

    const deleteResource = async () => {
        if (busy) {
            return;
        }

        setBusy(true);
        setError("");

        try {
            const response = await fetch(
                `${props.apiUrl}/${props.resource._id}`,
                {
                    method: "DELETE"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "The resource could not be deleted.");
                return;
            }

            props.onResourceDeleted(props.resource._id);
        } catch {
            setError("Could not connect to the server. Please try again.");
        } finally {
            setBusy(false);
        }
    };

    const resourceUpdated = (resource) => {
        props.onResourceUpdated(resource);
        setEditing(false);
        setMessage("Resource updated successfully.");
    };

    return (
        <dialog
            className="resource-modal"
            ref={dialogRef}
            onCancel={cancelModal}
            aria-labelledby="resource-modal-title"
            aria-busy={busy}
        >
            <div className="resource-modal-header">
                <p className="small-heading">
                    STUDY RESOURCE
                </p>

                <button
                    className="resource-close"
                    type="button"
                    onClick={closeModal}
                    disabled={busy}
                >
                    Close X
                </button>
            </div>

            <h2 id="resource-modal-title">
                {props.resource.title}
            </h2>

            {editing ? (
                <ResourceForm
                    key={props.resource._id}
                    apiUrl={props.apiUrl}
                    resource={props.resource}
                    onResourceUpdated={resourceUpdated}
                    onCancel={() => setEditing(false)}
                    onBusyChange={setBusy}
                />
            ) : (
                <>
                    <p className="resource-modal-description">
                        {props.resource.description}
                    </p>

                    <p className="resource-modal-url">
                        {props.resource.url}
                    </p>

                    <a
                        className="yellow-button"
                        href={props.resource.url}
                        target="_blank"
                        rel="noreferrer"
                    >
                        Visit Website →
                    </a>

                    {props.canManage && !confirmDelete && (
                        <div className="resource-modal-actions">
                            <button
                                className="resource-secondary-button"
                                type="button"
                                onClick={startEditing}
                            >
                                Edit Resource
                            </button>

                            <button
                                className="resource-delete-button"
                                type="button"
                                onClick={() => setConfirmDelete(true)}
                            >
                                Delete Resource
                            </button>
                        </div>
                    )}

                    {confirmDelete && (
                        <div className="resource-delete-confirmation">
                            <p>
                                Delete “{props.resource.title}”?
                                This removes it from the resource list.
                            </p>

                            <div className="resource-modal-actions">
                                <button
                                    className="resource-delete-button"
                                    type="button"
                                    onClick={deleteResource}
                                    disabled={busy}
                                >
                                    {busy ? "Deleting..." : "Yes, Delete"}
                                </button>

                                <button
                                    className="resource-secondary-button"
                                    type="button"
                                    onClick={cancelDelete}
                                    disabled={busy}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}

                    {error && (
                        <p
                            className="resource-modal-error"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}

                    <p
                        className="resource-feedback"
                        role="status"
                    >
                        {message}
                    </p>
                </>
            )}
        </dialog>
    );
};

export default ResourceModal;