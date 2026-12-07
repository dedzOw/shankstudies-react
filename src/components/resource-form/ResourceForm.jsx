import "./ResourceForm.css";
import { useId, useState } from "react";

const validateResource = (resource) => {
    if (resource.title.length < 3 || resource.title.length > 80) {
        return "The title must contain 3–80 characters.";
    }

    if (resource.description.length < 10 || resource.description.length > 500) {
        return "The description must contain 10–500 characters.";
    }

    const urlPattern = /^https?:\/\/[a-z0-9.-]+\.[a-z]{2,}(?::\d{1,5})?(?:[/?#][^\s]*)?$/i;

    if (resource.url.length > 500 ||!urlPattern.test(resource.url)) {
        return "Enter a website URL beginning with http:// or https://, with a maximum of 500 characters.";
    }
    return "";
};

const ResourceForm = (props) => {
    const [sending, setSending] = useState(false);
    const [result, setResult] = useState("");
    const [resultType, setResultType] = useState("");

    const formId = useId();
    const editing = Boolean(props.resource);

    const onSubmit = async (e) => {
        e.preventDefault();

        if (sending) {
            return;
        }

        const form = e.currentTarget;
        const formData = new FormData(form);

        const resource = {
            title: formData.get("title").trim(),
            url: formData.get("url").trim(),
            description: formData.get("description").trim()
        };

        const error = validateResource(resource);

        if (error) {
            setResult(error);
            setResultType("error");
            return;
        }

        const image = formData.get("img");

        if (!props.resource?.main_image && (!image || image.size === 0)) {
            setResult("Please choose a picture for the resource.");
            setResultType("error");
            return;
        }

        if (image && image.size > 0) {
            const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

            if (!validTypes.includes(image.type)) {
                setResult("Choose a JPG, PNG, GIF, or WebP picture.");
                setResultType("error");
                return;
            }

            if (image.size > 5 * 1024 * 1024) {
                setResult("The picture must be 5 MB or smaller.");
                setResultType("error");
                return;
            }
        } else {
            formData.delete("img");
        }

        formData.set("title", resource.title);
        formData.set("url", resource.url);
        formData.set("description", resource.description);

        setSending(true);
        setResult(editing ? "Saving your changes..." : "Adding your resource...");
        setResultType("");

        props.onBusyChange?.(true);

        try {
            const url = editing ? `${props.apiUrl}/${props.resource._id}` : props.apiUrl;

            const response = await fetch(url, { method: editing ? "PUT" : "POST", body: formData });

            const data = await response.json();

            if (!response.ok) {
                setResult(data.message || "The resource could not be saved.");
                setResultType("error");
                return;
            }

            if (editing) {
                props.onResourceUpdated(data);
            } else {
                props.onResourceAdded(data);
                form.reset();

                setResult("Resource added! You can find it in the list above.");
                setResultType("success");
            }
        } catch {
            setResult(
                "Could not connect to the server. Please try again."
            );
            setResultType("error");
        } finally {
            setSending(false);
            props.onBusyChange?.(false);
        }
    };

    return (
        <form
            className={`resource-form${editing ? " resource-edit-form" : ""}`}
            onSubmit={onSubmit}
            noValidate
            aria-busy={sending}
        >
            <p className="small-heading red-heading">
                {editing ? "UPDATE RESOURCE" : "HELP YOUR CLASSMATES"}
            </p>

            <h3>
                {editing ? "Edit Study Resource" : "Share a Study Resource"}
            </h3>

            <p>
                {editing ? "Update the information below, then save your changes." : "Found something helpful? Share a history website, video, or study guide."}
            </p>

            <fieldset
                className="resource-form-fields"
                disabled={sending}
            >
                <legend className="resource-sr-only">
                    Resource information
                </legend>

                <label htmlFor={`${formId}-title`}>
                    Resource Title
                    <input
                        id={`${formId}-title`}
                        name="title"
                        type="text"
                        defaultValue={props.resource?.title || ""}
                        minLength={3}
                        maxLength={80}
                        required
                    />
                </label>

                <label htmlFor={`${formId}-url`}>
                    Website URL
                    <input
                        id={`${formId}-url`}
                        name="url"
                        type="url"
                        defaultValue={props.resource?.url || ""}
                        maxLength={500}
                        placeholder="https://example.com"
                        required
                    />
                </label>

                <label htmlFor={`${formId}-description`}>
                    Short Description
                    <textarea
                        id={`${formId}-description`}
                        name="description"
                        defaultValue={props.resource?.description || ""}
                        minLength={10}
                        maxLength={500}
                        rows={4}
                        required
                    />
                </label>

                <label htmlFor={`${formId}-img`}>
                    Resource Picture
                    <input
                        id={`${formId}-img`}
                        name="img"
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        required={!props.resource?.main_image}
                    />
                </label>

                {props.resource?.main_image && (
                    <>
                        <p>Leave the picture field empty to keep this picture.</p>
                        <img className="resource-current-image" src={new URL(`/images/${encodeURIComponent(props.resource.main_image)}`, props.apiUrl).href} alt={props.resource.title}/>
                    </>
                )}
            </fieldset>

            <div className="resource-form-actions">
                <button className="yellow-button" type="submit" disabled={sending}>
                    {sending ? (editing ? "Saving..." : "Adding...") : (editing ? "Save Changes" : "Share Resource")}
                </button>

                {editing && (
                    <button
                        className="resource-secondary-button" type="button" onClick={props.onCancel} disabled={sending}>
                        Cancel
                    </button>
                )}
            </div>

            <p className={`resource-result ${resultType}`} role={resultType === "error" ? "alert" : "status"}>
                {result}
            </p>
        </form>
    );
};

export default ResourceForm;