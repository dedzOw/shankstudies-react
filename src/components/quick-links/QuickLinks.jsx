import "./QuickLinks.css";
import { useEffect, useState } from "react";
import ResourceForm from "../resource-form/ResourceForm";
import ResourceModal from "../resource-modal/ResourceModal";

const apiUrl = import.meta.env.DEV ? "http://localhost:3001/api/useful-links":"https://shankstudies-backend.onrender.com/api/useful-links";

const UsefulLink = (props) => {
    return (
        <button className="resource-card" type="button" onClick={() => props.onSelect(props.link)}>
            {props.link.main_image && (
                <img className="resource-card-image" src={new URL(`/images/${encodeURIComponent(props.link.main_image)}`, apiUrl).href} alt="" />
            )}

            <span className="resource-title">
                {props.link.title}
            </span>

            <span className="resource-description">
                {props.link.description}
            </span>

            <span className="resource-details-link">
            </span>
        </button>
    );
};

const QuickLinks = (props) => {
    const [links, setLinks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedId, setSelectedId] = useState(null);
    const [message, setMessage] = useState("");

    const selectedResource = links.find(
        (link) => link._id === selectedId
    );

    useEffect(() => {
        const controller = new AbortController();

        const getUsefulLinks = async () => {
            try {
                const response = await fetch(apiUrl, {
                    signal: controller.signal
                });

                if (!response.ok) {
                    throw new Error("Could not load resources.");
                }

                const data = await response.json();

                setLinks(data);
            } catch (error) {
                if (error.name !== "AbortError") {
                    setError("The resources could not be loaded. Try again");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        getUsefulLinks();

        return () => controller.abort();
    }, []);

    const addResource = (resource) => {
        setLinks((current) => [...current, resource]);
    };

    const updateResource = (resource) => {
        setLinks((current) =>
            current.map((link) =>
                link._id === resource._id ? resource : link
            )
        );

        setMessage("Resource updated successfully.");
    };

    const deleteResource = (id) => {
        setLinks((current) =>
            current.filter((link) => link._id !== id)
        );

        setSelectedId(null);
        setMessage("Resource deleted successfully.");
    };

    const selectResource = (resource) => {
        setMessage("");
        setSelectedId(resource._id);
    };

    return (
        <section className="quick-links">
            <div className="content-width">
                <h2>{props.title || "Quick Links"}</h2>

                {loading && (
                    <p role="status">Loading resources...</p>
                )}

                {error && (
                    <p role="alert">{error}</p>
                )}

                <p className="resource-feedback" role="status">
                    {message}
                </p>

                {!loading && !error && links.length === 0 && (
                    <p>No resources yet. Share one below.</p>
                )}

                <div className="quick-link-cards">
                    {links.map((link) => (
                        <UsefulLink
                            key={link._id}
                            link={link}
                            onSelect={selectResource}
                        />
                    ))}
                </div>

                {props.showForm && !loading && !error && (
                    <ResourceForm
                        apiUrl={apiUrl}
                        onResourceAdded={addResource}
                    />
                )}

                {selectedResource && (
                    <ResourceModal
                        resource={selectedResource}
                        apiUrl={apiUrl}
                        canManage={Boolean(props.showForm)}
                        onResourceUpdated={updateResource}
                        onResourceDeleted={deleteResource}
                        onClose={() => setSelectedId(null)}
                    />
                )}
            </div>
        </section>
    );
};

export default QuickLinks;