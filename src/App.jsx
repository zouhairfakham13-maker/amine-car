import { useMemo, useState } from "react";

export default function App() {
  const [page, setPage] = useState("dashboard");

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [users, setUsers] = useState([
    {
      id: 1,
      name: "Admin Amine Car",
      email: "admin@aminecar.com",
      password: "123456",
      role: "Admin",
    },
    {
      id: 2,
      name: "Agent Amine Car",
      email: "agent@aminecar.com",
      password: "123456",
      role: "Agent",
    },
  ]);

  const [currentUser, setCurrentUser] = useState(null);

  const [newUserForm, setNewUserForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Agent",
  });

  const [cars, setCars] = useState([
    {
      id: 1,
      name: "Dacia Logan",
      matricule: "12345-A-6",
      pricePerDay: 350,
      color: "Blanc",
      status: "Disponible",
      location: "Agence",
    },
    {
      id: 2,
      name: "Renault Clio",
      matricule: "45678-B-2",
      pricePerDay: 420,
      color: "Gris",
      status: "Louée",
      location: "Chez client",
    },
    {
      id: 3,
      name: "Hyundai Tucson",
      matricule: "98765-C-1",
      pricePerDay: 700,
      color: "Noir",
      status: "Disponible",
      location: "Agence",
    },
  ]);

  const [clients, setClients] = useState([
    {
      id: 1,
      name: "Yassine Amrani",
      phone: "0600000000",
      cin: "AB123456",
      permis: "P-778899",
      blacklist: false,
      cinPhoto: "",
      permisPhoto: "",
    },
    {
      id: 2,
      name: "Salma Idrissi",
      phone: "0611111111",
      cin: "CD987654",
      permis: "P-112233",
      blacklist: false,
      cinPhoto: "",
      permisPhoto: "",
    },
  ]);

  const [selectedClientId, setSelectedClientId] = useState(null);

  const [carForm, setCarForm] = useState({
    name: "",
    matricule: "",
    pricePerDay: "",
    color: "",
    location: "Agence",
  });

  const [clientForm, setClientForm] = useState({
    name: "",
    phone: "",
    cin: "",
    permis: "",
  });

  const [reservationForm, setReservationForm] = useState({
    clientId: "",
    phone: "",
    carId: "",
    start: "",
    end: "",
  });

  const [editingReservationId, setEditingReservationId] = useState(null);
  const [searchMatricule, setSearchMatricule] = useState("");
  const [notificationSettings] = useState({ system: true });

  const [reservations, setReservations] = useState([
    {
      id: 1,
      clientId: 1,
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
      clientId: 1,
      carId: 2,
      start: "2026-03-18",
      end: "2026-03-20",
      total: 840,
      status: "En cours",
      previousContractNumber: null,
      caution: 2000,
      returnedAt: null,
    },
  ]);

  const [alerts, setAlerts] = useState([
    {
      id: 1,
      contractNumber: "CTR-2026-001",
      matricule: "45678-B-2",
      message: "Had tonobile khassha dkhol lyoma",
      type: "Aujourd'hui",
    },
  ]);

  const [returnLog, setReturnLog] = useState([]);

  const [payments, setPayments] = useState([
    {
      id: 1,
      clientId: 1,
      contractNumber: "CTR-2026-001",
      amount: 500,
      mode: "Cash",
      date: "2026-03-18",
    },
  ]);

  const [expenses, setExpenses] = useState([
    {
      id: 1,
      label: "Lavage",
      amount: 80,
      date: "2026-03-18",
      carId: 2,
    },
    {
      id: 2,
      label: "Gasoil",
      amount: 200,
      date: "2026-03-18",
      carId: null,
    },
  ]);

  const [paymentForm, setPaymentForm] = useState({
    clientId: "",
    contractNumber: "",
    amount: "",
    mode: "Cash",
  });

  const [expenseForm, setExpenseForm] = useState({
    label: "",
    amount: "",
    carId: "",
  });

  const [previousContractInfo, setPreviousContractInfo] = useState(null);

  const isLoggedIn = !!currentUser;
  const isAdmin = currentUser?.role === "Admin";
  const lateFeePerDay = 100;
  const todayIso = new Date().toISOString().slice(0, 10);

  const selectedClient =
    clients.find((c) => c.id === selectedClientId) || null;

  const availableCars = cars.filter((c) => c.status === "Disponible").length;
  const rentedCars = cars.filter((c) => c.status === "Louée").length;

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

  const rankedClients = useMemo(() => {
    return clients
      .map((client) => {
        const clientContracts = contracts.filter((c) => c.clientId === client.id);
        const revenue = clientContracts.reduce((sum, c) => sum + Number(c.total || 0), 0);
        return {
          clientId: client.id,
          name: client.name,
          contractsCount: clientContracts.length,
          revenue,
        };
      })
      .sort((a, b) => b.revenue - a.revenue);
  }, [clients, contracts]);

  const latestContractByMatricule = useMemo(() => {
    if (!searchMatricule.trim()) return null;
    const car = cars.find(
      (c) => c.matricule.toLowerCase() === searchMatricule.trim().toLowerCase()
    );
    if (!car) return null;

    const carContracts = contracts
      .filter((c) => c.carId === car.id)
      .sort((a, b) => b.id - a.id);

    return carContracts[0] || null;
  }, [searchMatricule, cars, contracts]);

  const todayPayments = payments.filter((p) => p.date === todayIso);
  const todayExpenses = expenses.filter((e) => e.date === todayIso);
  const todayRevenue = todayPayments.reduce((sum, p) => sum + p.amount, 0);
  const todayOut = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

  const month = new Date().getMonth();
  const year = new Date().getFullYear();

  const monthlyPayments = payments.filter((p) => {
    const d = new Date(p.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const monthlyRevenue = monthlyPayments.reduce((sum, p) => sum + p.amount, 0);

  const monthlyContracts = contracts.filter((c) => {
    const d = new Date(c.start);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const bestCar = [...cars]
    .map((car) => ({
      name: car.name,
      revenue: contracts
        .filter((c) => c.carId === car.id)
        .reduce((sum, c) => sum + c.total, 0),
    }))
    .sort((a, b) => b.revenue - a.revenue)[0];

  const formatDate = (value) => {
    if (!value) return "-";
    if (value.includes("/")) return value;
    const [y, m, d] = value.split("-");
    return `${d}/${m}/${y}`;
  };

  const parseDdMmYyyy = (value) => {
    const [d, m, y] = value.split("/");
    return new Date(`${y}-${m}-${d}`);
  };

  const calcDays = (start, end) => {
    if (!start || !end) return 1;
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  const getClientName = (clientId) =>
    clients.find((c) => c.id === clientId)?.name || "-";

  const getCar = (carId) => cars.find((c) => c.id === carId);
  const getCarName = (carId) => getCar(carId)?.name || "-";
  const getCarMatricule = (carId) => getCar(carId)?.matricule || "-";

  const paymentByContract = (contractNumber) =>
    payments
      .filter((p) => p.contractNumber === contractNumber)
      .reduce((sum, p) => sum + p.amount, 0);

  const resetReservationForm = () => {
    setReservationForm({
      clientId: "",
      phone: "",
      carId: "",
      start: "",
      end: "",
    });
    setEditingReservationId(null);
  };

  const handleLogin = () => {
    const foundUser = users.find(
      (u) =>
        u.email === loginForm.email.trim() &&
        u.password === loginForm.password.trim()
    );

    if (!foundUser) {
      alert("Email ou mot de passe incorrect");
      return;
    }

    setCurrentUser(foundUser);
    setPage("dashboard");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setLoginForm({ email: "", password: "" });
  };

  const addUser = () => {
    if (!isAdmin) return;
    if (!newUserForm.name || !newUserForm.email || !newUserForm.password) {
      alert("3ammer informations dyal user");
      return;
    }

    const exists = users.some((u) => u.email === newUserForm.email);
    if (exists) {
      alert("Had email kayn deja");
      return;
    }

    setUsers([{ id: Date.now(), ...newUserForm }, ...users]);
    setNewUserForm({ name: "", email: "", password: "", role: "Agent" });
  };

  const deleteUser = (id) => {
    if (!isAdmin) return;
    if (currentUser?.id === id) {
      alert("Ma t9darch t7yed rassek");
      return;
    }
    setUsers(users.filter((u) => u.id !== id));
  };

  const addCar = () => {
    if (!carForm.name || !carForm.matricule || !carForm.pricePerDay) {
      alert("3ammer informations dyal tomobile");
      return;
    }

    const exists = cars.some(
      (c) => c.matricule.toLowerCase() === carForm.matricule.toLowerCase()
    );

    if (exists) {
      alert("Had matricule kayna deja");
      return;
    }

    setCars([
      {
        id: Date.now(),
        name: carForm.name,
        matricule: carForm.matricule,
        pricePerDay: Number(carForm.pricePerDay),
        color: carForm.color || "-",
        status: "Disponible",
        location: carForm.location || "Agence",
      },
      ...cars,
    ]);

    setCarForm({
      name: "",
      matricule: "",
      pricePerDay: "",
      color: "",
      location: "Agence",
    });
  };

  const deleteCar = (id) => {
    if (!isAdmin) return;
    setCars(cars.filter((c) => c.id !== id));
  };

  const addClient = () => {
    if (!clientForm.name || !clientForm.phone) {
      alert("3ammer informations dyal client");
      return;
    }

    setClients([
      {
        id: Date.now(),
        name: clientForm.name,
        phone: clientForm.phone,
        cin: clientForm.cin || "-",
        permis: clientForm.permis || "-",
        blacklist: false,
        cinPhoto: "",
        permisPhoto: "",
      },
      ...clients,
    ]);

    setClientForm({ name: "", phone: "", cin: "", permis: "" });
  };

  const updateClientDoc = (clientId, field, fileName) => {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, [field]: fileName } : c))
    );
  };

  const toggleBlacklist = (clientId) => {
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId ? { ...c, blacklist: !c.blacklist } : c
      )
    );
  };

  const prepareEditReservation = (reservation) => {
    setEditingReservationId(reservation.id);
    setReservationForm({
      clientId: String(reservation.clientId),
      phone: reservation.phone,
      carId: String(reservation.carId),
      start: reservation.start,
      end: reservation.end,
    });
    setPage("reservations");
  };

  const addOrUpdateReservation = () => {
    const { clientId, phone, carId, start, end } = reservationForm;

    if (!clientId || !phone || !carId || !start || !end) {
      alert("3ammer informations dyal réservation");
      return;
    }

    const client = clients.find((c) => c.id === Number(clientId));
    if (!client) return;

    if (client.blacklist) {
      alert("Had client kayn f blacklist");
      return;
    }

    const selectedCar = cars.find((c) => c.id === Number(carId));
    if (!selectedCar) return;

    const days = calcDays(start, end);
    const total = days * selectedCar.pricePerDay;

    if (editingReservationId) {
      const oldReservation = reservations.find((r) => r.id === editingReservationId);
      const oldContract = contracts.find(
        (c) =>
          c.carId === oldReservation?.carId &&
          c.clientId === oldReservation?.clientId &&
          c.status !== "Terminé" &&
          c.status !== "Prolongée"
      );

      setReservations((prev) =>
        prev.map((r) =>
          r.id === editingReservationId
            ? {
                ...r,
                clientId: Number(clientId),
                phone,
                carId: Number(carId),
                start,
                end,
                status: "Modifiée",
              }
            : r
        )
      );

      const newContractNumber = `CTR-2026-${String(contracts.length + 1).padStart(3, "0")}`;

      const newContract = {
        id: Date.now(),
        number: newContractNumber,
        clientId: Number(clientId),
        carId: Number(carId),
        start,
        end,
        total,
        status: "En cours",
        previousContractNumber: oldContract?.number || null,
        caution: 2000,
        returnedAt: null,
      };

      setContracts((prev) => [
        newContract,
        ...prev.map((c) =>
          oldContract && c.id === oldContract.id ? { ...c, status: "Prolongée" } : c
        ),
      ]);

      setPreviousContractInfo(
        oldContract
          ? { number: oldContract.number, status: "Prolongée" }
          : null
      );

      alert(`Prolongation enregistrée. Nouveau contrat: ${newContractNumber}`);
    } else {
      const contractNumber = `CTR-2026-${String(contracts.length + 1).padStart(3, "0")}`;

      setReservations([
        {
          id: Date.now(),
          clientId: Number(clientId),
          phone,
          carId: Number(carId),
          start,
          end,
          status: "Confirmée",
        },
        ...reservations,
      ]);

      setContracts([
        {
          id: Date.now() + 1,
          number: contractNumber,
          clientId: Number(clientId),
          carId: Number(carId),
          start,
          end,
          total,
          status: "En cours",
          previousContractNumber: null,
          caution: 2000,
          returnedAt: null,
        },
        ...contracts,
      ]);

      alert(`Contrat créé: ${contractNumber}`);
    }

    setCars((prev) =>
      prev.map((c) =>
        c.id === Number(carId)
          ? { ...c, status: "Louée", location: "Chez client" }
          : c
      )
    );

    resetReservationForm();
  };

  const returnCar = (contractId) => {
    const contract = contracts.find((c) => c.id === contractId);
    if (!contract) return;

    const today = new Date();
    const realReturnDate = `${String(today.getDate()).padStart(2, "0")}/${String(
      today.getMonth() + 1
    ).padStart(2, "0")}/${today.getFullYear()}`;

    const expected = parseDdMmYyyy(formatDate(contract.end));
    const real = parseDdMmYyyy(realReturnDate);

    expected.setHours(0, 0, 0, 0);
    real.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((real - expected) / (1000 * 60 * 60 * 24));
    const isLate = diffDays > 0;
    const lateDays = isLate ? diffDays : 0;
    const fee = lateDays * lateFeePerDay;
    const cautionReturned = Math.max(0, 2000 - fee);

    setContracts((prev) =>
      prev.map((c) =>
        c.id === contractId
          ? { ...c, status: "Terminé", returnedAt: realReturnDate }
          : c
      )
    );

    setCars((prev) =>
      prev.map((c) =>
        c.id === contract.carId
          ? { ...c, status: "Disponible", location: "Agence" }
          : c
      )
    );

    setAlerts((prev) => prev.filter((a) => a.contractNumber !== contract.number));

    setReturnLog((prev) => [
      {
        id: Date.now(),
        contract: contract.number,
        client: getClientName(contract.clientId),
        car: getCarName(contract.carId),
        matricule: getCarMatricule(contract.carId),
        expectedDate: formatDate(contract.end),
        returnedAt: realReturnDate,
        status: isLate ? "En retard" : "À temps",
        lateDays,
        fee,
        caution: 2000,
        cautionReturned,
      },
      ...prev,
    ]);
  };

  const addPayment = () => {
    if (!paymentForm.clientId || !paymentForm.amount) {
      alert("3ammer paiement");
      return;
    }

    setPayments([
      {
        id: Date.now(),
        clientId: Number(paymentForm.clientId),
        contractNumber: paymentForm.contractNumber || "-",
        amount: Number(paymentForm.amount),
        mode: paymentForm.mode,
        date: todayIso,
      },
      ...payments,
    ]);

    setPaymentForm({
      clientId: "",
      contractNumber: "",
      amount: "",
      mode: "Cash",
    });
  };

  const addExpense = () => {
    if (!expenseForm.label || !expenseForm.amount) {
      alert("3ammer dépense");
      return;
    }

    setExpenses([
      {
        id: Date.now(),
        label: expenseForm.label,
        amount: Number(expenseForm.amount),
        date: todayIso,
        carId: expenseForm.carId ? Number(expenseForm.carId) : null,
      },
      ...expenses,
    ]);

    setExpenseForm({
      label: "",
      amount: "",
      carId: "",
    });
  };

  const openPreviousContract = () => {
    if (!previousContractInfo) return;
    const old = contracts.find((c) => c.number === previousContractInfo.number);
    if (!old) return;

    alert(
      `Contrat l9dima\nNuméro: ${old.number}\nClient: ${getClientName(
        old.clientId
      )}\nVoiture: ${getCarName(old.carId)}\nPériode: ${formatDate(old.start)} - ${formatDate(
        old.end
      )}\nStatut: ${old.status}`
    );
  };

  const pageTitle = {
    dashboard: "Tableau de bord",
    cars: "Gestion des voitures",
    reservations: "Réservations",
    contracts: "Contrats",
    clients: "Base clients",
    caisse: "Paiements / Dépenses / Caisse",
    stats: "Statistiques",
    planning: "Planning des tonobilat",
    alerts: "Notifications",
    users: "Gestion utilisateurs",
  };

  const NavItem = ({ id, label }) => (
    <button
      onClick={() => setPage(id)}
      style={{
        width: "100%",
        textAlign: "left",
        padding: "13px 14px",
        border: "1px solid",
        borderColor: page === id ? "rgba(37,99,235,0.2)" : "transparent",
        borderRadius: "14px",
        cursor: "pointer",
        marginBottom: "8px",
        background: page === id ? "linear-gradient(135deg, #2563eb, #1d4ed8)" : "transparent",
        color: page === id ? "white" : "#cbd5e1",
        fontWeight: 700,
        fontSize: 14,
      }}
    >
      {label}
    </button>
  );

  const StatusBadge = ({ type, children }) => {
    const className =
      type === "green"
        ? "badge badge-green"
        : type === "red"
        ? "badge badge-red"
        : type === "yellow"
        ? "badge badge-yellow"
        : "badge badge-blue";

    return <span className={className}>{children}</span>;
  };

  if (!isLoggedIn) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
        }}
      >
        <div
          className="card-soft"
          style={{
            width: "100%",
            maxWidth: 430,
            padding: 28,
          }}
        >
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 34, fontWeight: 800 }}>🚗 Amine Car</div>
            <p style={{ marginTop: 8 }}>Connexion au système de gestion</p>
          </div>

          <input
            placeholder="Email"
            value={loginForm.email}
            onChange={(e) =>
              setLoginForm({ ...loginForm, email: e.target.value })
            }
            style={inputStyle}
          />

          <input
            placeholder="Mot de passe"
            type="password"
            value={loginForm.password}
            onChange={(e) =>
              setLoginForm({ ...loginForm, password: e.target.value })
            }
            style={inputStyle}
          />

          <button onClick={handleLogin} style={primaryButton}>
            Se connecter
          </button>

          <div
            style={{
              marginTop: 18,
              padding: 16,
              background: "#f8fafc",
              borderRadius: 14,
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Comptes de test</div>
            <div>Admin: admin@aminecar.com / 123456</div>
            <div>Agent: agent@aminecar.com / 123456</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "280px 1fr",
          minHeight: "100vh",
        }}
      >
        <aside
          style={{
            background: "linear-gradient(180deg, #020617 0%, #081227 100%)",
            padding: 22,
            color: "white",
            borderRight: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          <div
            style={{
              padding: 18,
              borderRadius: 18,
              background: "rgba(255,255,255,0.04)",
              marginBottom: 18,
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 800 }}>🚗 Amine Car Pro</div>
            <div style={{ marginTop: 16, color: "#e2e8f0", fontWeight: 700 }}>
              {currentUser.name}
            </div>
            <div style={{ color: "#94a3b8", marginTop: 4 }}>{currentUser.role}</div>
          </div>

          <NavItem id="dashboard" label="Tableau de bord" />
          <NavItem id="cars" label="Voitures" />
          <NavItem id="reservations" label="Réservations" />
          <NavItem id="contracts" label="Contrats" />
          <NavItem id="clients" label="Clients" />
          <NavItem id="caisse" label="Caisse" />
          <NavItem id="stats" label="Statistiques" />
          <NavItem id="planning" label="Planification" />
          <NavItem id="alerts" label="Notifications" />
          {isAdmin && <NavItem id="users" label="Utilisateurs" />}

          <button
            onClick={handleLogout}
            style={{
              ...dangerButton,
              width: "100%",
              marginTop: 16,
            }}
          >
            Déconnexion
          </button>
        </aside>

        <main style={{ padding: 26 }}>
          <div
            className="card-soft"
            style={{
              padding: 22,
              marginBottom: 20,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div>
              <h1 className="page-title" style={{ marginBottom: 4 }}>
                {pageTitle[page]}
              </h1>
              <p className="page-subtitle">
                Version moderne et structurée du système
              </p>
            </div>

            <div
              style={{
                padding: "10px 14px",
                borderRadius: 14,
                background: "#eff6ff",
                color: "#1d4ed8",
                fontWeight: 700,
              }}
            >
              Admin panel
            </div>
          </div>

          {page === "dashboard" && (
            <>
              <div style={grid4Style}>
                <StatCard title="Voitures" value={cars.length} sub={`${availableCars} disponibles`} />
                <StatCard title="Louées" value={rentedCars} sub="Voitures actuellement louées" />
                <StatCard title="Contrats" value={contracts.length} sub="Nombre total" />
                <StatCard title="Revenus" value={`${totalRevenue} DH`} sub="Montant contrats totaux" />
              </div>

              <div style={{ ...cardBox, marginTop: 20 }}>
                <SectionTitle title="Résumé rapide" />
                <div style={simpleGrid2}>
                  <InfoLine label="Paiement total" value={`${totalPayments} DH`} />
                  <InfoLine label="Dépenses totales" value={`${totalExpenses} DH`} />
                  <InfoLine label="Solde caisse" value={`${caisse} DH`} />
                  <InfoLine label="Voitures disponibles" value={availableCars} />
                </div>
              </div>

              <div style={{ ...cardBox, marginTop: 20 }}>
                <SectionTitle title="Recherche par matricule" />
                <input
                  style={inputStyle}
                  placeholder="Ex : 12345-A-6"
                  value={searchMatricule}
                  onChange={(e) => setSearchMatricule(e.target.value)}
                />
                {latestContractByMatricule && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: 16,
                      borderRadius: 14,
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                    }}
                  >
                    <InfoLine label="Dernier contrat" value={latestContractByMatricule.number} />
                    <InfoLine label="Client" value={getClientName(latestContractByMatricule.clientId)} />
                    <InfoLine
                      label="Période"
                      value={`${formatDate(latestContractByMatricule.start)} - ${formatDate(
                        latestContractByMatricule.end
                      )}`}
                    />
                    <InfoLine label="Statut" value={latestContractByMatricule.status} />
                  </div>
                )}
              </div>

              <div style={{ ...cardBox, marginTop: 20 }}>
                <SectionTitle title="Rapport journalier" />
                <div style={grid4Style}>
                  <StatCard title="Revenus اليوم" value={`${todayRevenue} DH`} sub="Paiements اليوم" />
                  <StatCard title="Dépenses اليوم" value={`${todayOut} DH`} sub="Sorties اليوم" />
                  <StatCard title="Louées" value={rentedCars} sub="En cours" />
                  <StatCard title="Disponibles" value={availableCars} sub="Prêtes" />
                </div>
              </div>
            </>
          )}

          {page === "cars" && (
            <div style={layout2Cols}>
              <div style={cardBox}>
                <SectionTitle title="Ajouter voiture" />
                <input
                  style={inputStyle}
                  placeholder="Marque / Modèle"
                  value={carForm.name}
                  onChange={(e) => setCarForm({ ...carForm, name: e.target.value })}
                />
                <input
                  style={inputStyle}
                  placeholder="Matricule unique"
                  value={carForm.matricule}
                  onChange={(e) => setCarForm({ ...carForm, matricule: e.target.value })}
                />
                <input
                  style={inputStyle}
                  placeholder="Prix par jour"
                  value={carForm.pricePerDay}
                  onChange={(e) => setCarForm({ ...carForm, pricePerDay: e.target.value })}
                />
                <input
                  style={inputStyle}
                  placeholder="Couleur"
                  value={carForm.color}
                  onChange={(e) => setCarForm({ ...carForm, color: e.target.value })}
                />
                <select
                  style={inputStyle}
                  value={carForm.location}
                  onChange={(e) => setCarForm({ ...carForm, location: e.target.value })}
                >
                  <option>Agence</option>
                  <option>Maintenance</option>
                </select>

                <button style={primaryButton} onClick={addCar}>
                  Ajouter voiture
                </button>
              </div>

              <div style={cardBox}>
                <SectionTitle title="Liste des voitures" />
                <div style={{ overflowX: "auto" }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th>Voiture</th>
                        <th>Matricule</th>
                        <th>Prix/jour</th>
                        <th>Couleur</th>
                        <th>Statut</th>
                        <th>Localisation</th>
                        {isAdmin && <th>Action</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {cars.map((car) => (
                        <tr key={car.id}>
                          <td>{car.name}</td>
                          <td>{car.matricule}</td>
                          <td>{car.pricePerDay} DH</td>
                          <td>{car.color}</td>
                          <td>
                            <StatusBadge type={car.status === "Disponible" ? "green" : "yellow"}>
                              {car.status}
                            </StatusBadge>
                          </td>
                          <td>{car.location}</td>
                          {isAdmin && (
                            <td>
                              <button style={dangerButton} onClick={() => deleteCar(car.id)}>
                                Supprimer
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {page === "reservations" && (
            <div style={layout2ColsWide}>
              <div style={cardBox}>
                <SectionTitle title={editingReservationId ? "Modifier réservation" : "Nouvelle réservation"} />
                <select
                  style={inputStyle}
                  value={reservationForm.clientId}
                  onChange={(e) => {
                    const client = clients.find((c) => c.id === Number(e.target.value));
                    setReservationForm({
                      ...reservationForm,
                      clientId: e.target.value,
                      phone: client?.phone || "",
                    });
                  }}
                >
                  <option value="">Choisir client</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>

                <input
                  style={inputStyle}
                  placeholder="Téléphone"
                  value={reservationForm.phone}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, phone: e.target.value })
                  }
                />

                <select
                  style={inputStyle}
                  value={reservationForm.carId}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, carId: e.target.value })
                  }
                >
                  <option value="">Choisir voiture</option>
                  {cars.map((car) => (
                    <option key={car.id} value={car.id}>
                      {car.name} - {car.matricule}
                    </option>
                  ))}
                </select>

                <input
                  style={inputStyle}
                  type="date"
                  value={reservationForm.start}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, start: e.target.value })
                  }
                />

                <input
                  style={inputStyle}
                  type="date"
                  value={reservationForm.end}
                  onChange={(e) =>
                    setReservationForm({ ...reservationForm, end: e.target.value })
                  }
                />

                <button style={primaryButton} onClick={addOrUpdateReservation}>
                  {editingReservationId ? "Modifier + prolonger" : "Enregistrer réservation"}
                </button>

                {editingReservationId && (
                  <button
                    onClick={resetReservationForm}
                    style={{ ...secondaryButton, marginTop: 10 }}
                  >
                    Annuler
                  </button>
                )}
              </div>

              <div style={cardBox}>
                <SectionTitle title="Réservations récentes" />
                <div style={{ overflowX: "auto" }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th>Client</th>
                        <th>Voiture</th>
                        <th>Période</th>
                        <th>Statut</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.map((r) => (
                        <tr key={r.id}>
                          <td>{getClientName(r.clientId)}</td>
                          <td>{getCarName(r.carId)}</td>
                          <td>{formatDate(r.start)} - {formatDate(r.end)}</td>
                          <td>
                            <StatusBadge type="blue">{r.status}</StatusBadge>
                          </td>
                          <td>
                            <button style={smallBlueButton} onClick={() => prepareEditReservation(r)}>
                              Modifier
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {page === "contracts" && (
            <>
              <div style={cardBox}>
                <SectionTitle title="Liste des contrats" />
                <div style={{ overflowX: "auto" }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th>N° Contrat</th>
                        <th>Client</th>
                        <th>Voiture</th>
                        <th>Matricule</th>
                        <th>Période</th>
                        <th>Total</th>
                        <th>Payé</th>
                        <th>Reste</th>
                        <th>Statut</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contracts.map((c) => {
                        const paid = paymentByContract(c.number);
                        const rest = Math.max(0, c.total - paid);

                        return (
                          <tr key={c.id}>
                            <td>{c.number}</td>
                            <td>{getClientName(c.clientId)}</td>
                            <td>{getCarName(c.carId)}</td>
                            <td>{getCarMatricule(c.carId)}</td>
                            <td>{formatDate(c.start)} - {formatDate(c.end)}</td>
                            <td>{c.total} DH</td>
                            <td>{paid} DH</td>
                            <td>{rest} DH</td>
                            <td>
                              <StatusBadge
                                type={
                                  c.status === "Terminé"
                                    ? "green"
                                    : c.status === "Prolongée"
                                    ? "yellow"
                                    : "blue"
                                }
                              >
                                {c.status}
                              </StatusBadge>
                            </td>
                            <td>
                              {c.status !== "Terminé" && c.status !== "Prolongée" && (
                                <button
                                  style={smallGreenButton}
                                  onClick={() => returnCar(c.id)}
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
              </div>

              {previousContractInfo && (
                <div style={{ ...cardBox, marginTop: 20 }}>
                  <SectionTitle title="Contrat l9dima" />
                  <InfoLine label="Numéro" value={previousContractInfo.number} />
                  <InfoLine label="Statut" value={previousContractInfo.status} />
                  <button style={{ ...primaryButton, marginTop: 12 }} onClick={openPreviousContract}>
                    Voir contrat l9dima
                  </button>
                </div>
              )}

              <div style={{ ...cardBox, marginTop: 20 }}>
                <SectionTitle title="Historique des retours" />
                <div style={{ overflowX: "auto" }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th>Contrat</th>
                        <th>Client</th>
                        <th>Voiture</th>
                        <th>Date prévue</th>
                        <th>Date réelle</th>
                        <th>Statut</th>
                        <th>Retard</th>
                        <th>Frais retard</th>
                        <th>Caution rendue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {returnLog.length === 0 ? (
                        <tr>
                          <td colSpan="9">Mazal ma kayn hata retour.</td>
                        </tr>
                      ) : (
                        returnLog.map((item) => (
                          <tr key={item.id}>
                            <td>{item.contract}</td>
                            <td>{item.client}</td>
                            <td>{item.car} - {item.matricule}</td>
                            <td>{item.expectedDate}</td>
                            <td>{item.returnedAt}</td>
                            <td>
                              <StatusBadge type={item.status === "En retard" ? "red" : "green"}>
                                {item.status}
                              </StatusBadge>
                            </td>
                            <td>{item.lateDays ? `${item.lateDays} jour(s)` : "-"}</td>
                            <td>{item.fee ? `${item.fee} DH` : "-"}</td>
                            <td>{item.cautionReturned} DH</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {page === "clients" && (
            <>
              <div style={layout2Cols}>
                <div style={cardBox}>
                  <SectionTitle title="Ajouter client" />
                  <input
                    style={inputStyle}
                    placeholder="Nom client"
                    value={clientForm.name}
                    onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  />
                  <input
                    style={inputStyle}
                    placeholder="Téléphone"
                    value={clientForm.phone}
                    onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                  />
                  <input
                    style={inputStyle}
                    placeholder="CIN"
                    value={clientForm.cin}
                    onChange={(e) => setClientForm({ ...clientForm, cin: e.target.value })}
                  />
                  <input
                    style={inputStyle}
                    placeholder="Permis"
                    value={clientForm.permis}
                    onChange={(e) => setClientForm({ ...clientForm, permis: e.target.value })}
                  />
                  <button style={primaryButton} onClick={addClient}>
                    Ajouter client
                  </button>
                </div>

                <div style={cardBox}>
                  <SectionTitle title="Classement clients" />
                  <div style={{ overflowX: "auto" }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Client</th>
                          <th>Nombre contrats</th>
                          <th>Chiffre d'affaires</th>
                          <th>Classement</th>
                          <th>Fiche</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rankedClients.map((item, index) => (
                          <tr key={item.clientId}>
                            <td>{index + 1}</td>
                            <td>{item.name}</td>
                            <td>{item.contractsCount}</td>
                            <td>{item.revenue} DH</td>
                            <td>{`Top ${index + 1}`}</td>
                            <td>
                              <button
                                style={smallBlueButton}
                                onClick={() => setSelectedClientId(item.clientId)}
                              >
                                Voir
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {selectedClient && (
                <div style={{ ...cardBox, marginTop: 20 }}>
                  <SectionTitle title={`Fiche client: ${selectedClient.name}`} />
                  <div style={simpleGrid2}>
                    <InfoLine label="Téléphone" value={selectedClient.phone} />
                    <InfoLine label="CIN" value={selectedClient.cin} />
                    <InfoLine label="Permis" value={selectedClient.permis} />
                    <InfoLine
                      label="Chiffre total"
                      value={`${
                        contracts
                          .filter((c) => c.clientId === selectedClient.id)
                          .reduce((sum, c) => sum + c.total, 0)
                      } DH`}
                    />
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <button
                      style={selectedClient.blacklist ? secondaryButton : dangerButton}
                      onClick={() => toggleBlacklist(selectedClient.id)}
                    >
                      {selectedClient.blacklist ? "Retirer blacklist" : "Ajouter blacklist"}
                    </button>
                  </div>

                  <div style={{ ...simpleGrid2, marginTop: 18 }}>
                    <div>
                      <label style={labelStyle}>Photo CIN</label>
                      <input
                        type="file"
                        style={inputStyle}
                        onChange={(e) =>
                          updateClientDoc(
                            selectedClient.id,
                            "cinPhoto",
                            e.target.files?.[0]?.name || ""
                          )
                        }
                      />
                      <div style={fileInfoStyle}>{selectedClient.cinPhoto || "Aucune photo"}</div>
                    </div>

                    <div>
                      <label style={labelStyle}>Photo permis</label>
                      <input
                        type="file"
                        style={inputStyle}
                        onChange={(e) =>
                          updateClientDoc(
                            selectedClient.id,
                            "permisPhoto",
                            e.target.files?.[0]?.name || ""
                          )
                        }
                      />
                      <div style={fileInfoStyle}>{selectedClient.permisPhoto || "Aucune photo"}</div>
                    </div>
                  </div>

                  <div style={{ marginTop: 18 }}>
                    <SectionTitle title="Historique contrats" />
                    <div style={{ overflowX: "auto" }}>
                      <table style={tableStyle}>
                        <thead>
                          <tr>
                            <th>Contrat</th>
                            <th>Voiture</th>
                            <th>Période</th>
                            <th>Montant</th>
                          </tr>
                        </thead>
                        <tbody>
                          {contracts
                            .filter((c) => c.clientId === selectedClient.id)
                            .map((c) => (
                              <tr key={c.id}>
                                <td>{c.number}</td>
                                <td>{getCarName(c.carId)}</td>
                                <td>{formatDate(c.start)} - {formatDate(c.end)}</td>
                                <td>{c.total} DH</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {page === "caisse" && (
            <div style={layout2Cols}>
              <div style={cardBox}>
                <SectionTitle title="Paiements clients" />

                <select
                  style={inputStyle}
                  value={paymentForm.clientId}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, clientId: e.target.value })
                  }
                >
                  <option value="">Choisir client</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <select
                  style={inputStyle}
                  value={paymentForm.contractNumber}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, contractNumber: e.target.value })
                  }
                >
                  <option value="">Choisir contrat</option>
                  {contracts.map((c) => (
                    <option key={c.id} value={c.number}>
                      {c.number}
                    </option>
                  ))}
                </select>

                <input
                  style={inputStyle}
                  placeholder="Montant"
                  value={paymentForm.amount}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, amount: e.target.value })
                  }
                />

                <select
                  style={inputStyle}
                  value={paymentForm.mode}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, mode: e.target.value })
                  }
                >
                  <option>Cash</option>
                  <option>Virement</option>
                  <option>Carte</option>
                </select>

                <button style={primaryButton} onClick={addPayment}>
                  Ajouter paiement
                </button>

                <div style={{ overflowX: "auto", marginTop: 18 }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th>Client</th>
                        <th>Contrat</th>
                        <th>Montant</th>
                        <th>Mode</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td>{getClientName(p.clientId)}</td>
                          <td>{p.contractNumber}</td>
                          <td>{p.amount} DH</td>
                          <td>{p.mode}</td>
                          <td>{p.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={cardBox}>
                <SectionTitle title="Dépenses" />

                <input
                  style={inputStyle}
                  placeholder="Type dépense"
                  value={expenseForm.label}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, label: e.target.value })
                  }
                />

                <input
                  style={inputStyle}
                  placeholder="Montant"
                  value={expenseForm.amount}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, amount: e.target.value })
                  }
                />

                <select
                  style={inputStyle}
                  value={expenseForm.carId}
                  onChange={(e) =>
                    setExpenseForm({ ...expenseForm, carId: e.target.value })
                  }
                >
                  <option value="">Aucune voiture</option>
                  {cars.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <button style={dangerButton} onClick={addExpense}>
                  Ajouter dépense
                </button>

                <div style={{ overflowX: "auto", marginTop: 18 }}>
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
                </div>

                <div
                  style={{
                    marginTop: 18,
                    padding: 16,
                    borderRadius: 14,
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <InfoLine label="Entrées" value={`${totalPayments} DH`} />
                  <InfoLine label="Sorties" value={`${totalExpenses} DH`} />
                  <InfoLine label="Solde" value={`${caisse} DH`} />
                </div>
              </div>
            </div>
          )}

          {page === "stats" && (
            <>
              <div style={grid4Style}>
                <StatCard title="Revenus du mois" value={`${monthlyRevenue} DH`} sub="Paiements du mois" />
                <StatCard title="Contrats ce mois" value={monthlyContracts.length} sub="Total contrats" />
                <StatCard title="Meilleure voiture" value={bestCar?.name || "-"} sub="Par revenus" />
                <StatCard
                  title="Clients actifs"
                  value={rankedClients.filter((c) => c.contractsCount > 0).length}
                  sub="Ce mois"
                />
              </div>

              <div style={{ ...cardBox, marginTop: 20 }}>
                <SectionTitle title="Revenus par voiture" />
                <div style={{ overflowX: "auto" }}>
                  <table style={tableStyle}>
                    <thead>
                      <tr>
                        <th>Voiture</th>
                        <th>Revenus</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cars.map((car) => {
                        const rev = contracts
                          .filter((c) => c.carId === car.id)
                          .reduce((sum, c) => sum + c.total, 0);
                        return (
                          <tr key={car.id}>
                            <td>{car.name} - {car.matricule}</td>
                            <td>{rev} DH</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {page === "planning" && (
            <div style={cardBox}>
              <SectionTitle title="Planning des tonobilat" />
              <div style={{ overflowX: "auto" }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th>Voiture</th>
                      <th>Matricule</th>
                      <th>Période</th>
                      <th>Client</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contracts.map((item) => (
                      <tr key={item.id}>
                        <td>{getCarName(item.carId)}</td>
                        <td>{getCarMatricule(item.carId)}</td>
                        <td>{formatDate(item.start)} - {formatDate(item.end)}</td>
                        <td>{getClientName(item.clientId)}</td>
                        <td>
                          <StatusBadge
                            type={
                              item.status === "Terminé"
                                ? "green"
                                : item.status === "En cours"
                                ? "red"
                                : "yellow"
                            }
                          >
                            {item.status === "Terminé"
                              ? "Disponible"
                              : item.status === "En cours"
                              ? "Louée"
                              : item.status}
                          </StatusBadge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === "alerts" && (
            <div style={cardBox}>
              <SectionTitle title="Notifications système" />
              <div style={{ marginBottom: 16 }}>
                System alerts:{" "}
                <StatusBadge type={notificationSettings.system ? "green" : "red"}>
                  {notificationSettings.system ? "Actif" : "Inactif"}
                </StatusBadge>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th>Contrat</th>
                      <th>Matricule</th>
                      <th>Message</th>
                      <th>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alerts.length === 0 ? (
                      <tr>
                        <td colSpan="4">Aucune notification</td>
                      </tr>
                    ) : (
                      alerts.map((a) => (
                        <tr key={a.id}>
                          <td>{a.contractNumber}</td>
                          <td>{a.matricule}</td>
                          <td>{a.message}</td>
                          <td>
                            <StatusBadge type="yellow">{a.type}</StatusBadge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === "users" && isAdmin && (
            <div style={cardBox}>
              <SectionTitle title="Gestion utilisateurs" />

              <div style={userGridStyle}>
                <input
                  style={inputStyle}
                  placeholder="Nom"
                  value={newUserForm.name}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, name: e.target.value })
                  }
                />
                <input
                  style={inputStyle}
                  placeholder="Email"
                  value={newUserForm.email}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, email: e.target.value })
                  }
                />
                <input
                  style={inputStyle}
                  placeholder="Mot de passe"
                  value={newUserForm.password}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, password: e.target.value })
                  }
                />
                <select
                  style={inputStyle}
                  value={newUserForm.role}
                  onChange={(e) =>
                    setNewUserForm({ ...newUserForm, role: e.target.value })
                  }
                >
                  <option>Agent</option>
                  <option>Admin</option>
                </select>
              </div>

              <button style={primaryButton} onClick={addUser}>
                Ajouter utilisateur
              </button>

              <div style={{ overflowX: "auto", marginTop: 20 }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th>Nom</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>
                          <StatusBadge type={u.role === "Admin" ? "blue" : "green"}>
                            {u.role}
                          </StatusBadge>
                        </td>
                        <td>
                          <button style={dangerButton} onClick={() => deleteUser(u.id)}>
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({ title, value, sub }) {
  return (
    <div className="card-soft" style={{ padding: 20 }}>
      <div style={{ color: "#64748b", fontSize: 14 }}>{title}</div>
      <div style={{ fontSize: 36, fontWeight: 800, marginTop: 10 }}>{value}</div>
      <div style={{ color: "#64748b", fontSize: 13, marginTop: 8 }}>{sub}</div>
    </div>
  );
}

function SectionTitle({ title }) {
  return (
    <h3 style={{ marginBottom: 16, fontSize: 22, fontWeight: 800 }}>{title}</h3>
  );
}

function InfoLine({ label, value }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        padding: "10px 0",
        borderBottom: "1px solid #eef2f7",
      }}
    >
      <span style={{ color: "#64748b" }}>{label}</span>
      <span style={{ fontWeight: 700 }}>{value}</span>
    </div>
  );
}

const layout2Cols = {
  display: "grid",
  gridTemplateColumns: "380px 1fr",
  gap: 20,
};

const layout2ColsWide = {
  display: "grid",
  gridTemplateColumns: "420px 1fr",
  gap: 20,
};

const grid4Style = {
  display: "grid",
  gridTemplateColumns: "repeat(4, 1fr)",
  gap: 16,
};

const simpleGrid2 = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 18,
};

const userGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(4, 1fr)",
  gap: 12,
  marginBottom: 12,
};

const cardBox = {
  background: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: 18,
  padding: 20,
  boxShadow: "0 10px 30px rgba(15,23,42,0.06)",
};

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  marginBottom: "12px",
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  boxSizing: "border-box",
  background: "#fff",
};

const primaryButton = {
  background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
  color: "white",
  border: "none",
  padding: "12px 16px",
  borderRadius: "12px",
  cursor: "pointer",
  fontWeight: 700,
};

const secondaryButton = {
  background: "#e2e8f0",
  color: "#0f172a",
  border: "none",
  padding: "12px 16px",
  borderRadius: "12px",
  cursor: "pointer",
  fontWeight: 700,
};

const dangerButton = {
  background: "linear-gradient(135deg, #ef4444, #dc2626)",
  color: "white",
  border: "none",
  padding: "10px 12px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: 700,
};

const smallBlueButton = {
  background: "#2563eb",
  color: "white",
  border: "none",
  padding: "8px 10px",
  borderRadius: "8px",
  cursor: "pointer",
};

const smallGreenButton = {
  background: "#16a34a",
  color: "white",
  border: "none",
  padding: "8px 10px",
  borderRadius: "8px",
  cursor: "pointer",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
};

const labelStyle = {
  display: "block",
  marginBottom: 8,
  fontWeight: 700,
};

const fileInfoStyle = {
  color: "#64748b",
  fontSize: 14,
  marginTop: 6,
};