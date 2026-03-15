import { useMemo, useState } from "react";

export default function App() {
  const [page, setPage] = useState("dashboard");

  const [cars, setCars] = useState([
    {
      id: 1,
      name: "Dacia Logan",
      matricule: "12345-A-6",
      pricePerDay: 350,
      status: "Disponible",
      color: "Blanc",
    },
    {
      id: 2,
      name: "Renault Clio",
      matricule: "45678-B-2",
      pricePerDay: 420,
      status: "Louée",
      color: "Gris",
    },
    {
      id: 3,
      name: "Hyundai Tucson",
      matricule: "98765-C-1",
      pricePerDay: 700,
      status: "Disponible",
      color: "Noir",
    },
  ]);

  const [reservations, setReservations] = useState([
    {
      id: 1,
      client: "Yassine Amrani",
      phone: "0600000000",
      carId: 2,
      start: "2026-03-18",
      end: "2026-03-20",
      status: "Confirmée",
    },
  ]);

  const [contracts, setContracts] = useState([
    {
      id: 1,
      number: "CTR-2026-001",
      client: "Yassine Amrani",
      carId: 2,
      start: "2026-03-18",
      end: "2026-03-20",
      total: 840,
      status: "En cours",
    },
  ]);

  const [clients] = useState([
    {
      id: 1,
      name: "Yassine Amrani",
      phone: "0600000000",
      cin: "AB123456",
      permis: "P-778899",
      blacklist: false,
    },
    {
      id: 2,
      name: "Salma Idrissi",
      phone: "0611111111",
      cin: "CD987654",
      permis: "P-112233",
      blacklist: false,
    },
  ]);

  const [payments, setPayments] = useState([
    { id: 1, client: "Yassine Amrani", amount: 500, mode: "Cash", date: "2026-03-18" },
  ]);

  const [expenses, setExpenses] = useState([
    { id: 1, label: "Lavage", amount: 80, date: "2026-03-18" },
    { id: 2, label: "Gasoil", amount: 200, date: "2026-03-18" },
  ]);

  const [carForm, setCarForm] = useState({
    name: "",
    matricule: "",
    pricePerDay: "",
    color: "",
  });

  const [reservationForm, setReservationForm] = useState({
    client: "",
    phone: "",
    carId: "",
    start: "",
    end: "",
  });

  const totalRevenue = useMemo(
    () => contracts.reduce((sum, c) => sum + Number(c.total || 0), 0),
    [contracts]
  );

  const totalPayments = useMemo(
    () => payments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [payments]
  );

  const totalExpenses = useMemo(
    () => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses]
  );

  const caisse = totalPayments - totalExpenses;
  const availableCars = cars.filter((c) => c.status === "Disponible").length;
  const rentedCars = cars.filter((c) => c.status === "Louée").length;

  const formatDate = (value) => {
    if (!value) return "";
    const [y, m, d] = value.split("-");
    return `${d}/${m}/${y}`;
  };

  const calcDays = (start, end) => {
    if (!start || !end) return 1;
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const addCar = () => {
    if (!carForm.name || !carForm.matricule || !carForm.pricePerDay) {
      alert("عمر معلومات الطوموبيل كاملة");
      return;
    }

    const exists = cars.some(
      (c) => c.matricule.toLowerCase() === carForm.matricule.toLowerCase()
    );

    if (exists) {
      alert("هاد matricule موجودة من قبل");
      return;
    }

    const newCar = {
      id: Date.now(),
      name: carForm.name,
      matricule: carForm.matricule,
      pricePerDay: Number(carForm.pricePerDay),
      status: "Disponible",
      color: carForm.color || "-",
    };

    setCars([newCar, ...cars]);
    setCarForm({ name: "", matricule: "", pricePerDay: "", color: "" });
  };

  const addReservation = () => {
    const { client, phone, carId, start, end } = reservationForm;

    if (!client || !phone || !carId || !start || !end) {
      alert("عمر معلومات الحجز كاملة");
      return;
    }

    const selectedCar = cars.find((c) => String(c.id) === String(carId));
    if (!selectedCar) {
      alert("اختار الطوموبيل");
      return;
    }

    const days = calcDays(start, end);
    const total = days * selectedCar.pricePerDay;
    const contractNumber = `CTR-2026-${String(contracts.length + 1).padStart(3, "0")}`;

    const newReservation = {
      id: Date.now(),
      client,
      phone,
      carId: selectedCar.id,
      start,
      end,
      status: "Confirmée",
    };

    const newContract = {
      id: Date.now() + 1,
      number: contractNumber,
      client,
      carId: selectedCar.id,
      start,
      end,
      total,
      status: "En cours",
    };

    setReservations([newReservation, ...reservations]);
    setContracts([newContract, ...contracts]);
    setCars(
      cars.map((c) =>
        c.id === selectedCar.id ? { ...c, status: "Louée" } : c
      )
    );

    setReservationForm({
      client: "",
      phone: "",
      carId: "",
      start: "",
      end: "",
    });

    alert(`تم إنشاء العقد: ${contractNumber}`);
  };

  const returnCar = (contractId) => {
    const contract = contracts.find((c) => c.id === contractId);
    if (!contract) return;

    setContracts(
      contracts.map((c) =>
        c.id === contractId ? { ...c, status: "Terminé" } : c
      )
    );

    setCars(
      cars.map((c) =>
        c.id === contract.carId ? { ...c, status: "Disponible" } : c
      )
    );
  };

  const navButton = (id, label) => (
    <button
      onClick={() => setPage(id)}
      style={{
        width: "100%",
        textAlign: "left",
        padding: "12px 14px",
        border: "none",
        borderRadius: "8px",
        cursor: "pointer",
        marginBottom: "8px",
        background: page === id ? "#1d4ed8" : "#0f172a",
        color: "white",
        fontWeight: 600,
      }}
    >
      {label}
    </button>
  );

  const cardStyle = {
    background: "white",
    borderRadius: "14px",
    padding: "18px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
    border: "1px solid #e5e7eb",
  };

  const statCard = (title, value, sub) => (
    <div style={cardStyle}>
      <div style={{ color: "#64748b", fontSize: 14 }}>{title}</div>
      <div style={{ fontSize: 30, fontWeight: 700, marginTop: 8 }}>{value}</div>
      <div style={{ color: "#64748b", fontSize: 13, marginTop: 8 }}>{sub}</div>
    </div>
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        fontFamily: "Arial, sans-serif",
        color: "#0f172a",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "260px 1fr",
          minHeight: "100vh",
        }}
      >
        <aside
          style={{
            background: "#020617",
            color: "white",
            padding: "22px",
          }}
        >
          <h2 style={{ marginTop: 0, marginBottom: 20 }}>🚗 Amine Car Pro</h2>
          {navButton("dashboard", "Dashboard")}
          {navButton("cars", "Voitures")}
          {navButton("reservations", "Réservations")}
          {navButton("contracts", "Contrats")}
          {navButton("clients", "Clients")}
          {navButton("caisse", "Caisse")}
          {navButton("stats", "Statistiques")}
        </aside>

        <main style={{ padding: "24px" }}>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ margin: 0 }}>
              {page === "dashboard" && "Dashboard"}
              {page === "cars" && "Gestion des voitures"}
              {page === "reservations" && "Réservations"}
              {page === "contracts" && "Contrats"}
              {page === "clients" && "Base clients"}
              {page === "caisse" && "Paiements / Dépenses / Caisse"}
              {page === "stats" && "Statistiques"}
            </h1>
            <p style={{ color: "#64748b" }}>
              Version professionnelle structurée
            </p>
          </div>

          {page === "dashboard" && (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 16,
                  marginBottom: 24,
                }}
              >
                {statCard("Voitures", cars.length, `${availableCars} disponibles`)}
                {statCard("Louées", rentedCars, "Voitures actuellement louées")}
                {statCard("Contrats", contracts.length, "Nombre total")}
                {statCard("Revenus", `${totalRevenue} DH`, "Montant total contrats")}
              </div>

              <div style={cardStyle}>
                <h3>Résumé rapide</h3>
                <ul>
                  <li>Total paiements: {totalPayments} DH</li>
                  <li>Total dépenses: {totalExpenses} DH</li>
                  <li>Solde caisse: {caisse} DH</li>
                </ul>
              </div>
            </>
          )}

          {page === "cars" && (
            <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 20 }}>
              <div style={cardStyle}>
                <h3>Ajouter voiture</h3>
                <input
                  placeholder="Marque / Modèle"
                  value={carForm.name}
                  onChange={(e) => setCarForm({ ...carForm, name: e.target.value })}
                  style={inputStyle}
                />
                <input
                  placeholder="Matricule unique"
                  value={carForm.matricule}
                  onChange={(e) =>
                    setCarForm({ ...carForm, matricule: e.target.value })
                  }
                  style={inputStyle}
                />
                <input
                  placeholder="Prix par jour"
                  value={carForm.pricePerDay}
                  onChange={(e) =>
                    setCarForm({ ...carForm, pricePerDay: e.target.value })
                  }
                  style={inputStyle}
                />
                <input
                  placeholder="Couleur"
                  value={carForm.color}
                  onChange={(e) => setCarForm({ ...carForm, color: e.target.value })}
                  style={inputStyle}
                />
                <button onClick={addCar} style={primaryButton}>
                  Ajouter voiture
                </button>
              </div>

              <div style={cardStyle}>
                <h3>Liste des voitures</h3>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th>Voiture</th>
                      <th>Matricule</th>
                      <th>Prix/jour</th>
                      <th>Couleur</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cars.map((car) => (
                      <tr key={car.id}>
                        <td>{car.name}</td>
                        <td>{car.matricule}</td>
                        <td>{car.pricePerDay} DH</td>
                        <td>{car.color}</td>
                        <td>{car.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === "reservations" && (
            <div style={{ display: "grid", gridTemplateColumns: "420px 1fr", gap: 20 }}>
              <div style={cardStyle}>
                <h3>Nouvelle réservation</h3>
                <input
                  placeholder="Nom client"
                  value={reservationForm.client}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, client: e.target.value })
                  }
                  style={inputStyle}
                />
                <input
                  placeholder="Téléphone"
                  value={reservationForm.phone}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, phone: e.target.value })
                  }
                  style={inputStyle}
                />
                <select
                  value={reservationForm.carId}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, carId: e.target.value })
                  }
                  style={inputStyle}
                >
                  <option value="">Choisir voiture</option>
                  {cars.map((car) => (
                    <option key={car.id} value={car.id}>
                      {car.name} - {car.matricule}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={reservationForm.start}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, start: e.target.value })
                  }
                  style={inputStyle}
                />
                <input
                  type="date"
                  value={reservationForm.end}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, end: e.target.value })
                  }
                  style={inputStyle}
                />
                <button onClick={addReservation} style={primaryButton}>
                  Enregistrer réservation
                </button>
              </div>

              <div style={cardStyle}>
                <h3>Réservations récentes</h3>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Voiture</th>
                      <th>Période</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r) => {
                      const car = cars.find((c) => c.id === r.carId);
                      return (
                        <tr key={r.id}>
                          <td>{r.client}</td>
                          <td>{car?.name || "-"}</td>
                          <td>
                            {formatDate(r.start)} - {formatDate(r.end)}
                          </td>
                          <td>{r.status}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === "contracts" && (
            <div style={cardStyle}>
              <h3>Liste des contrats</h3>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th>N° Contrat</th>
                    <th>Client</th>
                    <th>Voiture</th>
                    <th>Période</th>
                    <th>Total</th>
                    <th>Statut</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {contracts.map((c) => {
                    const car = cars.find((v) => v.id === c.carId);
                    return (
                      <tr key={c.id}>
                        <td>{c.number}</td>
                        <td>{c.client}</td>
                        <td>{car?.name || "-"}</td>
                        <td>
                          {formatDate(c.start)} - {formatDate(c.end)}
                        </td>
                        <td>{c.total} DH</td>
                        <td>{c.status}</td>
                        <td>
                          {c.status !== "Terminé" && (
                            <button
                              onClick={() => returnCar(c.id)}
                              style={smallGreenButton}
                            >
                              Retour voiture
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {page === "clients" && (
            <div style={cardStyle}>
              <h3>Base clients</h3>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Téléphone</th>
                    <th>CIN</th>
                    <th>Permis</th>
                    <th>Blacklist</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((c) => (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td>{c.phone}</td>
                      <td>{c.cin}</td>
                      <td>{c.permis}</td>
                      <td>{c.blacklist ? "Oui" : "Non"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {page === "caisse" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={cardStyle}>
                <h3>Paiements</h3>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Montant</th>
                      <th>Mode</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td>{p.client}</td>
                        <td>{p.amount} DH</td>
                        <td>{p.mode}</td>
                        <td>{p.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={cardStyle}>
                <h3>Dépenses</h3>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th>Libellé</th>
                      <th>Montant</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((e) => (
                      <tr key={e.id}>
                        <td>{e.label}</td>
                        <td>{e.amount} DH</td>
                        <td>{e.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ marginTop: 20 }}>
                  <h4>Résumé caisse</h4>
                  <p>Entrées: {totalPayments} DH</p>
                  <p>Sorties: {totalExpenses} DH</p>
                  <p>
                    <b>Solde: {caisse} DH</b>
                  </p>
                </div>
              </div>
            </div>
          )}

          {page === "stats" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
              {statCard("Revenus total contrats", `${totalRevenue} DH`, "Tous les contrats")}
              {statCard("Paiements encaissés", `${totalPayments} DH`, "Somme encaissée")}
              {statCard("Solde caisse", `${caisse} DH`, "Paiements - dépenses")}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginBottom: "12px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  boxSizing: "border-box",
};

const primaryButton = {
  background: "#1d4ed8",
  color: "white",
  border: "none",
  padding: "12px 16px",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: 700,
};

const smallGreenButton = {
  background: "#16a34a",
  color: "white",
  border: "none",
  padding: "8px 10px",
  borderRadius: "6px",
  cursor: "pointer",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
};