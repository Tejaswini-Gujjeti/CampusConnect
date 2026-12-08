
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import ListingForm from "../components/ListingForm";
import api from "../services/api";

import {
  Loading,
  ErrorMessage,
  getError,
  asArray,
} from "../components/SharedUI";

function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setItem(null);
    setError("");

    api.get("listings/mine/")
      .then((response) => {
        const owned = asArray(response.data).find(
          (listing) => String(listing.id) === id
        );

        if (!owned) {
          setError("You cannot edit this listing.");
          return;
        }

        setItem(owned);
      })
      .catch((err) => setError(getError(err)));
  }, [id]);

  async function save(data) {
    await api.patch(`listings/${id}/`, data);
    navigate("/my-listings");
  }

  return (
    <div className="cc-page">

      <div className="cc-heading">
        <div>
          <span className="cc-kicker">YOUR RESOURCES</span>
          <h1>Edit listing</h1>
          <p>Keep your listing information up to date.</p>
        </div>
      </div>

      {error ? (
        <ErrorMessage message={error} />
      ) : !item ? (
        <Loading />
      ) : (
        <ListingForm
          key={id}
          initialData={item}
          onSave={save}
          editing
        />
      )}

    </div>
  );
}

export default EditListing;
