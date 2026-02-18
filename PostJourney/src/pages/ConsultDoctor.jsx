import { useEffect, useState } from "react";

function ConsultDoctor() {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/doctors")
      .then(res => res.json())
      .then(data => setDoctors(data))
      .catch(err => console.error("Error fetching doctors:", err));
  }, []);

  return (
    <div style={{ padding: "30px" }}>
      <h2>Consult a Doctor</h2>

      {doctors.length === 0 && <p>No doctors available</p>}

      {doctors.map(doc => (
        <div key={doc._id}
          style={{
            border: "1px solid #ccc",
            padding: "15px",
            marginTop: "15px",
            borderRadius: "8px"
          }}
        >
          <h3>{doc.name}</h3>
          <p>Specialization: {doc.specialization}</p>
          <p>Email: {doc.email}</p>
          <p>Phone: {doc.phone}</p>
          <p>Fee: ₹{doc.fee}</p>

          <button style={{
            marginTop: "10px",
            padding: "6px 12px",
            backgroundColor: "#16a34a",
            color: "white",
            border: "none",
            borderRadius: "5px"
          }}>
            Book Consultation
          </button>
        </div>
      ))}
    </div>
  );
}

export default ConsultDoctor;
