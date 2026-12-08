
import { useNavigate } from "react-router-dom";
import ListingForm from "../components/ListingForm";
import api from "../services/api";

function CreateListing() {
  const navigate = useNavigate();

  async function save(data) {
    await api.post("listings/", data);
    navigate("/my-listings");
  }

  return (
    <div className="cc-page">

      <div className="cc-heading">
        <div>
          <span className="cc-kicker">SHARE SOMETHING</span>
          <h1>Create a listing</h1>
          <p>Something you no longer need could help another student.</p>
        </div>
      </div>

      <ListingForm onSave={save} />

    </div>
  );
}

export default CreateListing;
