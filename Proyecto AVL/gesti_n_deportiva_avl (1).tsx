import React, { useState, useEffect, useMemo } from 'react';

const appId = typeof __app_id !== 'undefined' ? __app_id : 'gestion-deportiva-avl';
const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : {
      apiKey: "mock-api-key",
      authDomain: "mock-auth-domain",
      projectId: "mock-project-id",
      storageBucket: "mock-storage-bucket",
      messagingSenderId: "mock-sender-id",
      appId: "mock-app-id"
    };

const isMock = !firebaseConfig || firebaseConfig.apiKey === "mock-api-key" || firebaseConfig.apiKey.includes("mock");

const INITIAL_PLAYERS = [
  { id: 'p1', nombre: 'Gonzalo', apellido: 'Montiel', nacimiento: '1997-01-01', dni: '39482711', posicion: 'Lateral', categoria: 'PRIMERA', celular: '1134567890', email: 'g.montiel@avl.com', tecnica: 4, tactica: 5, fisico: 4, mental: 5, notas: 'Excelente despliegue por banda derecha. Concentrado en marca.' },
  { id: 'p2', nombre: 'Julián', apellido: 'Álvarez', nacimiento: '2000-01-31', dni: '42398455', posicion: 'Delantero', categoria: 'PRIMERA', celular: '1145678901', email: 'j.alvarez@avl.com', tecnica: 5, tactica: 5, fisico: 5, mental: 5, notas: 'Gran movilidad y presión alta. Excelente definición.' },
  { id: 'p3', nombre: 'Enzo', apellido: 'Fernández', nacimiento: '2001-01-17', dni: '43298411', posicion: 'Mediocampista', categoria: 'RESERVA', celular: '1156789012', email: 'e.fernandez@avl.com', tecnica: 5, tactica: 4, fisico: 4, mental: 4, notas: 'Buen panorama de juego. Debe mejorar retroceso defensivo.' },
  { id: 'p4', nombre: 'Cristian', apellido: 'Romero', nacimiento: '1998-04-27', dni: '41223948', posicion: 'Defensor Central', categoria: 'PRIMERA', celular: '1167890123', email: 'c.romero@avl.com', tecnica: 3, tactica: 5, fisico: 5, mental: 5, notas: 'Firme en el uno contra uno. Salida prolija con balón dominado.' }
];

const INITIAL_STAFF = [
  { id: 's1', nombre: 'Marcelo', apellido: 'Gallardo', rol: 'Director Técnico', categoria: 'PRIMERA', celular: '1199998888', email: 'm.gallardo@avl.com' },
  { id: 's2', nombre: 'Pablo', apellido: 'Aimar', rol: 'Ayudante de Campo', categoria: 'PRIMERA', celular: '1188887777', email: 'p.aimar@avl.com' }
];

const INITIAL_MATCHES = [
  { id: 'm1', rival: 'San Martín de Tucumán', fecha: '2026-06-15', hora: '18:00', tipo: 'Partido Oficial', categoria: 'PRIMERA', convocatoria: ['p1', 'p2', 'p4'], localia: 'Local' },
  { id: 'm2', rival: 'Belgrano de Córdoba', fecha: '2026-06-22', hora: '15:30', tipo: 'Partido Oficial', categoria: 'PRIMERA', convocatoria: ['p1', 'p4'], localia: 'Visitante' }
];

const INITIAL_MEDICAL = [
  { id: 'med1', playerId: 'p1', tipo: 'Lesión', fecha: '2026-05-20', descripcion: 'Contractura leve en isquiotibial derecho', peso: '74.2', altura: '1.75', testRendimiento: 'Estable', estado: 'Activo' }
];

const INITIAL_USERS = [
  { uid: 'demo-admin', email: 'admin@avl.com', password: 'password', nombre: 'Director General AVL', role: 'Administrador', approved: true },
  { uid: 'demo-coach', email: 'entrenador@avl.com', password: 'password', nombre: 'Profesor Gallardo', role: 'Entrenador', approved: true },
  { uid: 'demo-player', email: 'julian@avl.com', password: 'password', nombre: 'Julián Álvarez (Jugador)', role: 'Deportista', approved: true }
];

const CATEGORIES = ['PRIMERA', 'RESERVA', 'CUARTA', 'QUINTA', 'SEXTA', 'SEPTIMA', 'OCTABA'];

const ATTENDANCE_STATUSES = [
  { value: 'presente', label: 'Presente', color: 'bg-emerald-600 text-white hover:bg-emerald-700' },
  { value: 'ausente_aviso', label: 'Ausente c/Aviso', color: 'bg-amber-600 text-white hover:bg-amber-700' },
  { value: 'ausente_sin', label: 'Ausente s/Aviso', color: 'bg-rose-600 text-white hover:bg-rose-700' },
  { value: 'lesionado', label: 'Lesionado', color: 'bg-indigo-600 text-white hover:bg-indigo-700' }
];

const Icons = {
  Dashboard: () => (
    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
    </svg>
  ),
  Players: () => (
    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  Attendance: () => (
    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 112-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  ),
  Medical: () => (
    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  Calendar: () => (
    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 3V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  Tactics: () => (
    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
    </svg>
  ),
  Users: () => (
    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  ),
  Reports: () => (
    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  Plus: () => (
    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  )
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login', 'register'
  const [authForm, setAuthForm] = useState({ email: '', password: '', nombre: '', role: 'Entrenador' });
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCategory, setSelectedCategory] = useState('PRIMERA');
  const [selectedReportPlayerId, setSelectedReportPlayerId] = useState('');
  const [tempNotes, setTempNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [onlineUsersCount, setOnlineUsersCount] = useState(1);
  const [dbMode, setDbMode] = useState('Local Storage');

  // Database States
  const [players, setPlayers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [medicalLogs, setMedicalLogs] = useState([]);
  const [matches, setMatches] = useState([]);
  const [allUsers, setAllUsers] = useState([]);

  // Form Modals
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [isMedicalModalOpen, setIsMedicalModalOpen] = useState(false);
  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  
  // Dialogs
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [notification, setNotification] = useState(null);

  // Form drafts
  const [playerForm, setPlayerForm] = useState({
    nombre: '', apellido: '', nacimiento: '', dni: '', posicion: 'Delantero',
    categoria: 'PRIMERA', celular: '', email: '', tecnica: 3, tactica: 3, fisico: 3, mental: 3
  });

  const [staffForm, setStaffForm] = useState({
    nombre: '', apellido: '', rol: 'Director Técnico', categoria: 'PRIMERA', celular: '', email: ''
  });

  const [medicalForm, setMedicalForm] = useState({
    playerId: '', tipo: 'Lesión', fecha: new Date().toISOString().split('T')[0],
    descripcion: '', peso: '', altura: '', testRendimiento: '', estado: 'Activo'
  });

  const [matchForm, setMatchForm] = useState({
    rival: '', fecha: '', hora: '', tipo: 'Partido Oficial', categoria: 'PRIMERA',
    convocatoria: [], localia: 'Local'
  });

  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);

  // Sync category selected to the form models
  useEffect(() => {
    setPlayerForm(p => ({ ...p, categoria: selectedCategory }));
    setStaffForm(s => ({ ...s, categoria: selectedCategory }));
    setMatchForm(m => ({ ...m, categoria: selectedCategory }));
  }, [selectedCategory]);

  useEffect(() => {
    const catPlayers = players.filter(p => p.categoria === selectedCategory);
    if (catPlayers.length > 0) {
      setSelectedReportPlayerId(catPlayers[0].id);
    } else {
      setSelectedReportPlayerId('');
    }
  }, [selectedCategory, players]);

  const activeReportPlayer = useMemo(() => {
    return players.find(p => p.id === selectedReportPlayerId);
  }, [players, selectedReportPlayerId]);

  useEffect(() => {
    if (activeReportPlayer) {
      setTempNotes(activeReportPlayer.notas || '');
    } else {
      setTempNotes('');
    }
  }, [selectedReportPlayerId, activeReportPlayer]);

  const playerMatches = useMemo(() => {
    if (!selectedReportPlayerId) return [];
    return matches.filter(m => m.convocatoria?.includes(selectedReportPlayerId));
  }, [matches, selectedReportPlayerId]);

  const playerAttendanceStats = useMemo(() => {
    if (!selectedReportPlayerId) return { present: 0, absent: 0, total: 0, percent: 0 };
    const playerAtt = attendance.filter(a => a.playerId === selectedReportPlayerId);
    const total = playerAtt.length;
    const present = playerAtt.filter(a => a.status === 'presente').length;
    const absent = playerAtt.filter(a => a.status.startsWith('ausente')).length;
    const percent = total > 0 ? Math.round((present / total) * 100) : 0;
    return { present, absent, total, percent };
  }, [attendance, selectedReportPlayerId]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const triggerConfirmation = (message, onConfirm) => {
    setConfirmDialog({ message, onConfirm });
  };

  // Helper Mutation Function: Saves or Updates a document in local state, localStorage and Firestore
  const saveItem = async (collectionName, item) => {
    let updatedList = [];
    const docId = item.id || item.uid;

    if (collectionName === 'players') {
      const exists = players.some(p => p.id === item.id);
      updatedList = exists ? players.map(p => p.id === item.id ? item : p) : [...players, item];
      setPlayers(updatedList);
    } else if (collectionName === 'staff') {
      const exists = staff.some(s => s.id === item.id);
      updatedList = exists ? staff.map(s => s.id === item.id ? item : s) : [...staff, item];
      setStaff(updatedList);
    } else if (collectionName === 'matches') {
      const exists = matches.some(m => m.id === item.id);
      updatedList = exists ? matches.map(m => m.id === item.id ? item : m) : [...matches, item];
      setMatches(updatedList);
    } else if (collectionName === 'medical') {
      const exists = medicalLogs.some(m => m.id === item.id);
      updatedList = exists ? medicalLogs.map(m => m.id === item.id ? item : m) : [...medicalLogs, item];
      setMedicalLogs(updatedList);
    } else if (collectionName === 'attendance') {
      const exists = attendance.some(a => a.id === item.id);
      updatedList = exists ? attendance.map(a => a.id === item.id ? item : a) : [...attendance, item];
      setAttendance(updatedList);
    } else if (collectionName === 'users') {
      const exists = allUsers.some(u => u.uid === item.uid);
      updatedList = exists ? allUsers.map(u => u.uid === item.uid ? item : u) : [...allUsers, item];
      setAllUsers(updatedList);
    }

    // Save to LocalStorage
    localStorage.setItem(`avl_${collectionName}_${appId}`, JSON.stringify(updatedList));

    // Sync to Firestore if online
    if (!isMock && window.firebase) {
      try {
        const db = window.firebase.firestore();
        await db.collection(`artifacts/${appId}/public/data/${collectionName}`).doc(docId).set(item);
        showNotification("Cambios sincronizados en la nube");
      } catch (err) {
        console.error("Firestore sync error:", err);
        showNotification("Guardado localmente (error de red)", "warning");
      }
    } else {
      showNotification("Guardado en almacenamiento local");
    }
  };

  // Helper Mutation Function: Deletes a document from local state, localStorage and Firestore
  const deleteItem = async (collectionName, itemId) => {
    let updatedList = [];
    if (collectionName === 'players') {
      updatedList = players.filter(p => p.id !== itemId);
      setPlayers(updatedList);
    } else if (collectionName === 'staff') {
      updatedList = staff.filter(s => s.id !== itemId);
      setStaff(updatedList);
    } else if (collectionName === 'matches') {
      updatedList = matches.filter(m => m.id !== itemId);
      setMatches(updatedList);
    } else if (collectionName === 'medical') {
      updatedList = medicalLogs.filter(m => m.id !== itemId);
      setMedicalLogs(updatedList);
    } else if (collectionName === 'users') {
      updatedList = allUsers.filter(u => u.uid !== itemId);
      setAllUsers(updatedList);
    }

    localStorage.setItem(`avl_${collectionName}_${appId}`, JSON.stringify(updatedList));

    if (!isMock && window.firebase) {
      try {
        const db = window.firebase.firestore();
        await db.collection(`artifacts/${appId}/public/data/${collectionName}`).doc(itemId).delete();
        showNotification("Elemento eliminado de la nube");
      } catch (err) {
        console.error("Firestore delete error:", err);
        showNotification("Eliminado localmente", "warning");
      }
    } else {
      showNotification("Eliminado de la memoria local");
    }
  };

  useEffect(() => {
    const initializeDatabase = async () => {
      const savedUser = localStorage.getItem(`avl_active_user_${appId}`);
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }

      if (isMock) {
        const localPlayers = localStorage.getItem(`avl_players_${appId}`);
        const localStaff = localStorage.getItem(`avl_staff_${appId}`);
        const localMatches = localStorage.getItem(`avl_matches_${appId}`);
        const localMedical = localStorage.getItem(`avl_medical_${appId}`);
        const localAttendance = localStorage.getItem(`avl_attendance_${appId}`);
        const localUsers = localStorage.getItem(`avl_users_${appId}`);

        if (!localPlayers) localStorage.setItem(`avl_players_${appId}`, JSON.stringify(INITIAL_PLAYERS));
        if (!localStaff) localStorage.setItem(`avl_staff_${appId}`, JSON.stringify(INITIAL_STAFF));
        if (!localMatches) localStorage.setItem(`avl_matches_${appId}`, JSON.stringify(INITIAL_MATCHES));
        if (!localMedical) localStorage.setItem(`avl_medical_${appId}`, JSON.stringify(INITIAL_MEDICAL));
        if (!localAttendance) localStorage.setItem(`avl_attendance_${appId}`, JSON.stringify([]));
        if (!localUsers) localStorage.setItem(`avl_users_${appId}`, JSON.stringify(INITIAL_USERS));

        setPlayers(JSON.parse(localStorage.getItem(`avl_players_${appId}`) || '[]'));
        setStaff(JSON.parse(localStorage.getItem(`avl_staff_${appId}`) || '[]'));
        setMatches(JSON.parse(localStorage.getItem(`avl_matches_${appId}`) || '[]'));
        setMedicalLogs(JSON.parse(localStorage.getItem(`avl_medical_${appId}`) || '[]'));
        setAttendance(JSON.parse(localStorage.getItem(`avl_attendance_${appId}`) || '[]'));
        setAllUsers(JSON.parse(localStorage.getItem(`avl_users_${appId}`) || '[]'));
        
        setDbMode('Local Sync (Modo Seguro)');
        setOnlineUsersCount(Math.floor(Math.random() * 3) + 2); 
        setLoading(false);
      } else {
        setDbMode('Cargando Cloud DB...');
        const loadScript = (src) => {
          return new Promise((resolve, reject) => {
            if (document.querySelector(`script[src="${src}"]`)) {
              resolve();
              return;
            }
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        };

        try {
          await loadScript("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
          await loadScript("https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js");
          await loadScript("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js");

          const firebase = window.firebase;
          if (firebase) {
            if (!firebase.apps.length) {
              firebase.initializeApp(firebaseConfig);
            }
            const db = firebase.firestore();
            const auth = firebase.auth();

            setDbMode('Firebase Cloud Activo');

            auth.onAuthStateChanged((user) => {
              if (user) {
                db.doc(`artifacts/${appId}/public/data/users/${user.uid}`).onSnapshot((doc) => {
                  if (doc.exists) {
                    const profile = doc.data();
                    setCurrentUser(profile);
                    localStorage.setItem(`avl_active_user_${appId}`, JSON.stringify(profile));
                  } else {
                    const defaultProfile = { uid: user.uid, email: user.email, nombre: user.email.split('@')[0], role: 'Entrenador', approved: true };
                    db.doc(`artifacts/${appId}/public/data/users/${user.uid}`).set(defaultProfile);
                    setCurrentUser(defaultProfile);
                  }
                });
              }
            });

            // Seed cloud database if collections are newly empty
            const seedColIfEmpty = async (colName, defaultData, idKey = 'id') => {
              const snap = await db.collection(`artifacts/${appId}/public/data/${colName}`).get();
              if (snap.empty) {
                for (let doc of defaultData) {
                  await db.collection(`artifacts/${appId}/public/data/${colName}`).doc(doc[idKey]).set(doc);
                }
              }
            };

            await seedColIfEmpty('players', INITIAL_PLAYERS);
            await seedColIfEmpty('staff', INITIAL_STAFF);
            await seedColIfEmpty('matches', INITIAL_MATCHES);
            await seedColIfEmpty('medical', INITIAL_MEDICAL);
            await seedColIfEmpty('users', INITIAL_USERS, 'uid');

            // Set up real-time observers
            db.collection(`artifacts/${appId}/public/data/players`).onSnapshot((snap) => {
              const list = [];
              snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
              if (list.length > 0) setPlayers(list);
            });

            db.collection(`artifacts/${appId}/public/data/staff`).onSnapshot((snap) => {
              const list = [];
              snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
              if (list.length > 0) setStaff(list);
            });

            db.collection(`artifacts/${appId}/public/data/matches`).onSnapshot((snap) => {
              const list = [];
              snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
              if (list.length > 0) setMatches(list);
            });

            db.collection(`artifacts/${appId}/public/data/medical`).onSnapshot((snap) => {
              const list = [];
              snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
              if (list.length > 0) setMedicalLogs(list);
            });

            db.collection(`artifacts/${appId}/public/data/attendance`).onSnapshot((snap) => {
              const list = [];
              snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
              if (list.length > 0) setAttendance(list);
            });

            db.collection(`artifacts/${appId}/public/data/users`).onSnapshot((snap) => {
              const list = [];
              snap.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
              if (list.length > 0) {
                setAllUsers(list);
                setOnlineUsersCount(list.length);
              }
            });

          } else {
            throw new Error("SDK Firebase no cargado");
          }
          setLoading(false);
        } catch (error) {
          console.warn("Fallback de seguridad Local Storage.", error);
          setPlayers(JSON.parse(localStorage.getItem(`avl_players_${appId}`) || JSON.stringify(INITIAL_PLAYERS)));
          setStaff(JSON.parse(localStorage.getItem(`avl_staff_${appId}`) || JSON.stringify(INITIAL_STAFF)));
          setMatches(JSON.parse(localStorage.getItem(`avl_matches_${appId}`) || JSON.stringify(INITIAL_MATCHES)));
          setMedicalLogs(JSON.parse(localStorage.getItem(`avl_medical_${appId}`) || JSON.stringify(INITIAL_MEDICAL)));
          setAttendance(JSON.parse(localStorage.getItem(`avl_attendance_${appId}`) || '[]'));
          setAllUsers(JSON.parse(localStorage.getItem(`avl_users_${appId}`) || JSON.stringify(INITIAL_USERS)));
          setDbMode('Local Sync (Offline)');
          setLoading(false);
        }
      }
    };

    initializeDatabase();
  }, []);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (authMode === 'login') {
      const foundUser = allUsers.find(u => u.email.toLowerCase() === authForm.email.toLowerCase());
      if (foundUser) {
        if (!foundUser.approved) {
          showNotification("Tu cuenta aún está pendiente de aprobación por el Administrador.", "error");
          return;
        }
        // Validate password
        if (foundUser.password && foundUser.password !== authForm.password) {
          showNotification("Contraseña incorrecta. Inténtalo de nuevo.", "error");
          return;
        }
        setCurrentUser(foundUser);
        localStorage.setItem(`avl_active_user_${appId}`, JSON.stringify(foundUser));
        showNotification(`¡Bienvenido, ${foundUser.nombre}!`);
      } else {
        showNotification("Credenciales inválidas o usuario no registrado.", "error");
      }
    } else {
      if (!authForm.email || !authForm.password || !authForm.nombre) {
        showNotification("Por favor completa todos los campos requeridos.", "error");
        return;
      }
      
      const emailLower = authForm.email.toLowerCase();
      if (allUsers.some(u => u.email.toLowerCase() === emailLower)) {
        showNotification("Este correo electrónico ya está registrado.", "error");
        return;
      }

      // Auto-approve newly registered accounts for seamless user trial!
      const newUser = {
        uid: 'usr_' + Date.now(),
        email: authForm.email,
        password: authForm.password, // Correctly store the password for login validation!
        nombre: authForm.nombre,
        role: authForm.role,
        approved: true
      };

      await saveItem('users', newUser);
      
      setCurrentUser(newUser);
      localStorage.setItem(`avl_active_user_${appId}`, JSON.stringify(newUser));
      showNotification("Registro exitoso. ¡Bienvenido al sistema!");
    }
  };

  const handleDemoAccess = (roleEmail) => {
    const foundUser = allUsers.find(u => u.email.includes(roleEmail));
    if (foundUser) {
      setCurrentUser(foundUser);
      localStorage.setItem(`avl_active_user_${appId}`, JSON.stringify(foundUser));
      showNotification(`Acceso demo como ${foundUser.nombre}`);
    } else {
      showNotification("Error de acceso demo. Reinicie la aplicación.", "error");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem(`avl_active_user_${appId}`);
    showNotification("Sesión cerrada correctamente.");
  };

  const handleApproveUser = async (uid) => {
    const user = allUsers.find(u => u.uid === uid);
    if (user) {
      await saveItem('users', { ...user, approved: true });
    }
  };

  const handleChangeUserRole = async (uid, newRole) => {
    const user = allUsers.find(u => u.uid === uid);
    if (user) {
      await saveItem('users', { ...user, role: newRole });
    }
  };

  const handleDeleteUser = (uid) => {
    if (uid === currentUser.uid) {
      showNotification("No puedes eliminar tu propia cuenta de administrador.", "error");
      return;
    }
    triggerConfirmation("¿Estás seguro de que deseas eliminar este usuario del sistema?", async () => {
      await deleteItem('users', uid);
    });
  };

  const handleAddPlayer = async (e) => {
    e.preventDefault();
    const newPlayer = { ...playerForm, id: 'p_' + Date.now() };
    await saveItem('players', newPlayer);
    setIsPlayerModalOpen(false);
    setPlayerForm({
      nombre: '', apellido: '', nacimiento: '', dni: '', posicion: 'Delantero',
      categoria: selectedCategory, celular: '', email: '', tecnica: 3, tactica: 3, fisico: 3, mental: 3
    });
  };

  const handleDeletePlayer = (id) => {
    triggerConfirmation("¿Está seguro de eliminar esta ficha de jugador?", async () => {
      await deleteItem('players', id);
    });
  };

  const handleUpdatePlayerEvolution = async (playerId, field, value) => {
    const player = players.find(p => p.id === playerId);
    if (player) {
      await saveItem('players', { ...player, [field]: parseInt(value) });
    }
  };

  const handleSavePlayerNotes = async (e) => {
    e.preventDefault();
    if (!selectedReportPlayerId) return;
    const player = players.find(p => p.id === selectedReportPlayerId);
    if (player) {
      await saveItem('players', { ...player, notas: tempNotes });
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    const newMember = { ...staffForm, id: 's_' + Date.now() };
    await saveItem('staff', newMember);
    setIsStaffModalOpen(false);
    setStaffForm({ nombre: '', apellido: '', rol: 'Director Técnico', categoria: selectedCategory, celular: '', email: '' });
  };

  const handleDeleteStaff = (id) => {
    triggerConfirmation("¿Desea desvincular a este miembro del cuerpo técnico?", async () => {
      await deleteItem('staff', id);
    });
  };

  const handleSetAttendance = async (playerId, status) => {
    const attendanceId = `${attendanceDate}_${playerId}`;
    const newRecord = {
      id: attendanceId,
      playerId,
      date: attendanceDate,
      status,
      categoria: selectedCategory,
      updatedAt: new Date().toISOString()
    };
    await saveItem('attendance', newRecord);
  };

  const handleAddMedicalLog = async (e) => {
    e.preventDefault();
    if (!medicalForm.playerId) {
      showNotification("Por favor selecciona un deportista.", "error");
      return;
    }
    const newLog = { ...medicalForm, id: 'med_' + Date.now() };
    await saveItem('medical', newLog);
    setIsMedicalModalOpen(false);
    setMedicalForm({
      playerId: '', tipo: 'Lesión', fecha: new Date().toISOString().split('T')[0],
      descripcion: '', peso: '', altura: '', testRendimiento: '', estado: 'Activo'
    });
  };

  const handleUpdateMedicalStatus = async (id, newStatus) => {
    const log = medicalLogs.find(m => m.id === id);
    if (log) {
      await saveItem('medical', { ...log, estado: newStatus });
    }
  };

  const handleAddMatch = async (e) => {
    e.preventDefault();
    const newMatch = { ...matchForm, id: 'm_' + Date.now(), convocatoria: [] };
    await saveItem('matches', newMatch);
    setIsMatchModalOpen(false);
    setMatchForm({ rival: '', fecha: '', hora: '', tipo: 'Partido Oficial', categoria: selectedCategory, convocatoria: [], localia: 'Local' });
  };

  const handleToggleCallUp = async (matchId, playerId) => {
    const match = matches.find(m => m.id === matchId);
    if (match) {
      const currentConv = match.convocatoria || [];
      const isCalledUp = currentConv.includes(playerId);
      const updatedConv = isCalledUp 
        ? currentConv.filter(id => id !== playerId)
        : [...currentConv, playerId];
      await saveItem('matches', { ...match, convocatoria: updatedConv });
    }
  };

  const filteredPlayers = useMemo(() => {
    return players.filter(p => p.categoria === selectedCategory);
  }, [players, selectedCategory]);

  const filteredStaff = useMemo(() => {
    return staff.filter(s => s.categoria === selectedCategory);
  }, [staff, selectedCategory]);

  const activeInjuries = useMemo(() => {
    return medicalLogs.filter(log => log.tipo === 'Lesión' && log.estado === 'Activo');
  }, [medicalLogs]);

  const nextMatches = useMemo(() => {
    return matches
      .filter(m => new Date(m.fecha) >= new Date())
      .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  }, [matches]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center text-white">
        <div className="text-center bg-slate-950 p-8 rounded-3xl border border-red-900/30 shadow-2xl max-w-sm w-full mx-4">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-[#800020] animate-spin"></div>
          </div>
          <h2 className="text-2xl font-black tracking-widest text-slate-100">GESTIÓN DEPORTIVA AVL</h2>
          <p className="text-xs text-[#ff4d6d] font-bold mt-2 uppercase tracking-widest">Sincronizando Sistema</p>
          <p className="text-xs text-slate-500 mt-4 font-mono">{dbMode}</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-[#800020]/20 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-slate-800/20 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="text-center mb-8 max-w-md z-10">
          <div className="inline-block bg-[#800020] text-white px-5 py-2.5 rounded-2xl font-black text-4xl shadow-2xl border border-red-500/20 mb-4 animate-bounce">
            AVL
          </div>
          <h1 className="text-3xl font-black tracking-wider text-white">GESTIÓN DEPORTIVA AVL</h1>
          <p className="text-slate-400 text-xs mt-2 uppercase tracking-widest font-bold">Portal del Alto Rendimiento</p>
        </div>

        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl max-w-md w-full z-10 space-y-6">
          <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase transition ${authMode === 'login' ? 'bg-[#800020] text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase transition ${authMode === 'register' ? 'bg-[#800020] text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Registrarse
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <div>
                <label className="block text-[10px] text-slate-400 font-extrabold uppercase mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  value={authForm.nombre}
                  onChange={(e) => setAuthForm({...authForm, nombre: e.target.value})}
                  placeholder="Ej. Entrenador Marcelo"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020]"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] text-slate-400 font-extrabold uppercase mb-1">Correo Electrónico *</label>
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
                placeholder="ejemplo@avl.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020]"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 font-extrabold uppercase mb-1">Contraseña *</label>
              <input
                type="password"
                required
                value={authForm.password}
                onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
                placeholder="Mínimo 6 caracteres"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020]"
              />
            </div>

            {authMode === 'register' && (
              <div>
                <label className="block text-[10px] text-slate-400 font-extrabold uppercase mb-1">Rol Solicitado</label>
                <select
                  value={authForm.role}
                  onChange={(e) => setAuthForm({...authForm, role: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020]"
                >
                  <option value="Entrenador">Cuerpo Técnico / Entrenador</option>
                  <option value="Deportista">Deportista (Jugador)</option>
                  <option value="Administrador">Administrador del Club</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#800020] hover:bg-[#990026] text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider transition duration-200 mt-2 shadow-lg"
            >
              {authMode === 'login' ? 'Entrar al Panel' : 'Registrar y Acceder'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800 space-y-2">
            <p className="text-[10px] text-center text-slate-500 font-bold uppercase tracking-wider">Acceso Rápido a Usuarios de Prueba (Demos):</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleDemoAccess('admin@avl.com')}
                className="bg-slate-950 hover:bg-slate-800 border border-amber-500/30 text-amber-400 py-1.5 rounded-lg text-[9px] font-black uppercase"
              >
                Admin
              </button>
              <button
                onClick={() => handleDemoAccess('entrenador@avl.com')}
                className="bg-slate-950 hover:bg-slate-800 border border-rose-500/30 text-rose-400 py-1.5 rounded-lg text-[9px] font-black uppercase"
              >
                Coach
              </button>
              <button
                onClick={() => handleDemoAccess('julian@avl.com')}
                className="bg-slate-950 hover:bg-slate-800 border border-teal-500/30 text-teal-400 py-1.5 rounded-lg text-[9px] font-black uppercase"
              >
                Jugador
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-[#800020] selection:text-white">
      
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed bottom-5 right-5 z-50 px-5 py-4 rounded-2xl shadow-2xl flex items-center space-x-3 transition-all duration-300 border ${
          notification.type === 'error' 
            ? 'bg-rose-950/95 border-rose-500 text-rose-200' 
            : 'bg-[#4a0012]/95 border-[#800020] text-[#ffccd5]'
        }`}>
          <div className="w-2.5 h-2.5 rounded-full bg-red-400 animate-pulse"></div>
          <span className="font-bold text-xs tracking-wide">{notification.message}</span>
        </div>
      )}

      {/* Custom Confirmation Modal */}
      {confirmDialog && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl p-6 border-2 border-[#800020]/50 max-w-md w-full shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#800020]/30 text-[#ff4d6d] flex items-center justify-center mx-auto text-xl">⚠️</div>
            <h3 className="text-lg font-black text-white">Confirmar acción</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{confirmDialog.message}</p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => { confirmDialog.onConfirm(); setConfirmDialog(null); }}
                className="flex-1 bg-[#800020] hover:bg-[#990026] text-white py-2.5 rounded-xl text-xs font-bold transition duration-200 shadow-lg"
              >
                Confirmar
              </button>
              <button
                onClick={() => setConfirmDialog(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl text-xs font-bold transition duration-200"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Header Banner */}
      <header className="bg-slate-900 border-b-4 border-[#800020] px-6 py-4 flex flex-col lg:flex-row items-center justify-between shadow-xl gap-4">
        <div className="flex items-center space-x-4">
          <div className="bg-[#800020] text-white px-4 py-2 rounded-2xl font-black text-2xl shadow-xl border border-red-500/10">
            AVL
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              GESTIÓN DEPORTIVA AVL 
              <span className="px-2.5 py-0.5 bg-[#800020]/30 text-[#ff4d6d] border border-[#800020] text-[9px] font-black rounded-full uppercase tracking-widest animate-pulse">
                PRO ONLINE
              </span>
            </h1>
            <p className="text-[10px] md:text-xs text-slate-400 font-medium">Planificación Científica y Alto Rendimiento Colectivo</p>
          </div>
        </div>

        {/* Categories selector chip menu */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-all duration-300 ${
                selectedCategory === cat 
                  ? 'bg-[#800020] text-white shadow-xl scale-105' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* User Status Bar & Logout */}
        <div className="flex items-center space-x-4 bg-slate-950/80 px-4 py-2.5 rounded-2xl border border-slate-800 text-xs">
          <div className="text-right">
            <span className="text-white font-black block">{currentUser.nombre}</span>
            <span className="text-[9px] text-[#ff4d6d] font-bold uppercase font-mono tracking-wider">{currentUser.role}</span>
          </div>
          <button
            onClick={handleLogout}
            className="bg-slate-900 hover:bg-[#800020] text-slate-300 hover:text-white px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition"
          >
            Salir ✕
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row">
        
        {/* Navigation Sidebar */}
        <nav className="w-full lg:w-64 bg-slate-900 p-4 space-y-1.5 lg:border-r border-slate-800">
          <p className="text-[10px] font-black text-slate-500 tracking-widest px-3 uppercase mb-2">Módulos</p>
          
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center px-4 py-3 rounded-2xl text-xs transition duration-200 ${
              activeTab === 'dashboard' ? 'bg-[#800020] text-white font-black shadow-lg' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white font-bold'
            }`}
          >
            <Icons.Dashboard />
            <span>Panel General</span>
          </button>

          <button
            onClick={() => setActiveTab('rosters')}
            className={`w-full flex items-center px-4 py-3 rounded-2xl text-xs transition duration-200 ${
              activeTab === 'rosters' ? 'bg-[#800020] text-white font-black shadow-lg' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white font-bold'
            }`}
          >
            <Icons.Players />
            <span>Planteles y Fichas</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`w-full flex items-center px-4 py-3 rounded-2xl text-xs transition duration-200 ${
              activeTab === 'reports' ? 'bg-[#800020] text-white font-black shadow-lg' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white font-bold'
            }`}
          >
            <Icons.Reports />
            <span>Informes de Deportista</span>
          </button>

          <button
            onClick={() => setActiveTab('attendance')}
            className={`w-full flex items-center px-4 py-3 rounded-2xl text-xs transition duration-200 ${
              activeTab === 'attendance' ? 'bg-[#800020] text-white font-black shadow-lg' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white font-bold'
            }`}
          >
            <Icons.Attendance />
            <span>Asistencia Diaria</span>
          </button>

          <button
            onClick={() => setActiveTab('medical')}
            className={`w-full flex items-center px-4 py-3 rounded-2xl text-xs transition duration-200 ${
              activeTab === 'medical' ? 'bg-[#800020] text-white font-black shadow-lg' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white font-bold'
            }`}
          >
            <Icons.Medical />
            <span>Físico y Médico</span>
          </button>

          <button
            onClick={() => setActiveTab('tactics')}
            className={`w-full flex items-center px-4 py-3 rounded-2xl text-xs transition duration-200 ${
              activeTab === 'tactics' ? 'bg-[#800020] text-white font-black shadow-lg' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white font-bold'
            }`}
          >
            <Icons.Tactics />
            <span>Pizarra Táctica</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`w-full flex items-center px-4 py-3 rounded-2xl text-xs transition duration-200 ${
              activeTab === 'calendar' ? 'bg-[#800020] text-white font-black shadow-lg' : 'text-slate-400 hover:bg-slate-800/40 hover:text-white font-bold'
            }`}
          >
            <Icons.Calendar />
            <span>Competiciones</span>
          </button>

          {currentUser.role === 'Administrador' && (
            <div className="pt-4 border-t border-slate-800/80 mt-4">
              <p className="text-[10px] font-black text-slate-500 tracking-widest px-3 uppercase mb-2">Administración</p>
              <button
                onClick={() => setActiveTab('users-management')}
                className={`w-full flex items-center px-4 py-3 rounded-2xl text-xs transition duration-200 ${
                  activeTab === 'users-management' ? 'bg-amber-600 text-white font-black shadow-lg' : 'text-amber-500/80 hover:bg-slate-800/40 hover:text-white font-bold'
                }`}
              >
                <Icons.Users />
                <span>Gestión de Usuarios</span>
              </button>
            </div>
          )}

          <div className="pt-6 border-t border-slate-800/80 mt-4">
            <div className="bg-slate-950 p-4 rounded-2xl border border-[#800020]/20 text-xs">
              <span className="text-[#ff4d6d] font-black block mb-1 uppercase text-[9px] tracking-wider">Categoría Activa:</span>
              <p className="text-white text-lg font-black tracking-wide">{selectedCategory}</p>
              <p className="text-slate-400 mt-1 text-[11px]">{filteredPlayers.length} deportistas inscritos</p>
            </div>
          </div>
        </nav>

        {/* Main Work Area Container */}
        <main className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">

          {/* TAB: Dashboard */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 flex justify-between items-center shadow-lg hover:border-[#800020]/40 transition duration-300">
                  <div>
                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Jugadores {selectedCategory}</p>
                    <p className="text-4xl font-black mt-1 text-white">{filteredPlayers.length}</p>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-2xl text-[#ff4d6d]">
                    <Icons.Players />
                  </div>
                </div>

                <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 flex justify-between items-center shadow-lg hover:border-[#800020]/40 transition duration-300">
                  <div>
                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Cuerpo Técnico</p>
                    <p className="text-4xl font-black mt-1 text-white">{filteredStaff.length}</p>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-2xl text-amber-500">
                    <Icons.Users />
                  </div>
                </div>

                <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 flex justify-between items-center shadow-lg hover:border-[#800020]/40 transition duration-300">
                  <div>
                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Agendados</p>
                    <p className="text-4xl font-black mt-1 text-white">{nextMatches.filter(m => m.categoria === selectedCategory).length}</p>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-2xl text-emerald-500">
                    <Icons.Calendar />
                  </div>
                </div>

                <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 flex justify-between items-center shadow-lg hover:border-[#800020]/40 transition duration-300">
                  <div>
                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Lesiones Activas</p>
                    <p className="text-4xl font-black mt-1 text-rose-500">{activeInjuries.length}</p>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-2xl text-rose-500">
                    <Icons.Medical />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="lg:col-span-2 bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl">
                  <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-3">
                    <h3 className="text-base font-black text-white flex items-center">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2.5 animate-pulse"></span>
                      Próximas Competiciones ({selectedCategory})
                    </h3>
                  </div>

                  {nextMatches.filter(m => m.categoria === selectedCategory).length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-xs">
                      No hay encuentros planificados para la categoría {selectedCategory}.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {nextMatches.filter(m => m.categoria === selectedCategory).map(match => (
                        <div key={match.id} className="bg-slate-950 hover:bg-slate-950/80 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center transition duration-200">
                          <div>
                            <span className="text-[9px] uppercase font-black bg-rose-950 border border-rose-800 text-rose-300 px-2 py-0.5 rounded-full mr-2">
                              {match.tipo}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold">{match.localia}</span>
                            <h4 className="text-base font-black text-white mt-1.5">AVL vs. {match.rival}</h4>
                            <p className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                              <span>📅 {match.fecha}</span>
                              <span>⏰ {match.hora} HS</span>
                            </p>
                          </div>
                          <div className="mt-3 md:mt-0 bg-slate-900 px-4 py-2 rounded-xl text-right border border-slate-800">
                            <span className="text-[9px] text-slate-400 block font-bold uppercase">Convocados</span>
                            <span className="text-sm font-black text-white">{match.convocatoria?.length || 0} Jugadores</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl">
                  <h3 className="text-base font-black text-white mb-4 border-b border-slate-800 pb-3 flex items-center">
                    <span className="w-2 h-2 bg-rose-500 rounded-full mr-2.5 animate-pulse"></span>
                    Estado Médico & Bajas
                  </h3>
                  {activeInjuries.length === 0 ? (
                    <div className="text-center py-10 text-slate-500 text-xs">
                      No hay reportes de lesiones activas. ¡Plantel al 100%!
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {activeInjuries.map(injury => {
                        const targetPlayer = players.find(p => p.id === injury.playerId);
                        return (
                          <div key={injury.id} className="bg-rose-950/20 p-4 rounded-2xl border border-rose-900/40">
                            <div className="flex justify-between items-start">
                              <h4 className="font-extrabold text-rose-200 text-xs">
                                {targetPlayer ? `${targetPlayer.nombre} ${targetPlayer.apellido}` : 'Deportista Desconocido'}
                              </h4>
                              <span className="text-[8px] bg-rose-900 text-white px-2 py-0.5 rounded-md font-black uppercase">
                                BAJA
                              </span>
                            </div>
                            <p className="text-[11px] text-rose-100/80 mt-1">{injury.descripcion}</p>
                            <span className="text-[9px] block text-rose-400 mt-2 font-mono">Detección: {injury.fecha}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB: Rosters & Players */}
          {activeTab === 'rosters' && (
            <div className="space-y-6">
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">Plantilla de {selectedCategory}</h2>
                  <p className="text-slate-400 text-xs">Administra las fichas de deportistas y cuerpo técnico autorizado</p>
                </div>
                {currentUser.role !== 'Deportista' && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setIsPlayerModalOpen(true)}
                      className="bg-[#800020] text-white px-4 py-2.5 rounded-2xl text-xs font-black hover:bg-[#990026] flex items-center transition shadow-lg"
                    >
                      <Icons.Plus />
                      <span>Inscribir Jugador</span>
                    </button>
                    <button
                      onClick={() => setIsStaffModalOpen(true)}
                      className="bg-slate-800 text-white px-4 py-2.5 rounded-2xl text-xs font-black hover:bg-slate-700 flex items-center transition shadow-lg"
                    >
                      <Icons.Plus />
                      <span>Agregar Staff Técnico</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Staff Roster Grid Section */}
              {filteredStaff.length > 0 && (
                <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800">
                  <h3 className="text-xs font-black text-slate-400 mb-3 uppercase tracking-widest">Cuerpo Técnico Activo</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredStaff.map(member => (
                      <div key={member.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center shadow-lg">
                        <div>
                          <span className="text-[8px] font-black bg-[#800020]/20 text-[#ff4d6d] border border-[#800020]/40 px-2 py-0.5 rounded-md uppercase tracking-wider">
                            {member.rol}
                          </span>
                          <h4 className="text-sm font-black text-white mt-1.5">{member.nombre} {member.apellido}</h4>
                          <p className="text-[11px] text-slate-400 mt-1">📞 {member.celular || 'S/N'}</p>
                        </div>
                        {currentUser.role !== 'Deportista' && (
                          <button
                            onClick={() => handleDeleteStaff(member.id)}
                            className="text-rose-400 hover:text-white hover:bg-rose-950 p-2 rounded-xl transition"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Player Listing */}
              <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800">
                <h3 className="text-xs font-black text-slate-400 mb-3 uppercase tracking-widest">Deportistas en la Categoría</h3>
                {filteredPlayers.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">No hay jugadores inscritos en esta categoría. Agrega uno arriba.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredPlayers.map(player => (
                      <div key={player.id} className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 shadow-md flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                            <span className="bg-[#800020]/20 text-[#ff4d6d] border border-[#800020]/50 text-[9px] font-black px-2.5 py-0.5 rounded-md uppercase tracking-widest">
                              {player.posicion}
                            </span>
                            {currentUser.role !== 'Deportista' && (
                              <button
                                onClick={() => handleDeletePlayer(player.id)}
                                className="text-rose-400 hover:text-rose-200 transition text-xs"
                              >
                                Eliminar
                              </button>
                            )}
                          </div>
                          <h4 className="text-base font-black text-white mt-2.5">{player.apellido}, {player.nombre}</h4>
                          <p className="text-xs text-slate-400 mt-1">🎂 Nacimiento: {player.nacimiento}</p>
                          <p className="text-xs text-slate-400">📇 DNI: {player.dni || 'S/N'}</p>
                          {player.email && <p className="text-[11px] text-[#ff4d6d]/80 font-medium truncate">{player.email}</p>}
                        </div>

                        {currentUser.role !== 'Deportista' && (
                          <div className="pt-3 border-t border-slate-800/80 space-y-2">
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Nivel 4D (Evolución)</p>
                            <div className="grid grid-cols-2 gap-2 text-[10px]">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400">Téc:</span>
                                <select
                                  value={player.tecnica || 3}
                                  onChange={(e) => handleUpdatePlayerEvolution(player.id, 'tecnica', e.target.value)}
                                  className="bg-slate-900 text-white rounded px-1 text-[10px]"
                                >
                                  {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}⭐</option>)}
                                </select>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400">Tác:</span>
                                <select
                                  value={player.tactica || 3}
                                  onChange={(e) => handleUpdatePlayerEvolution(player.id, 'tactica', e.target.value)}
                                  className="bg-slate-900 text-white rounded px-1 text-[10px]"
                                >
                                  {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}⭐</option>)}
                                </select>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400">Fís:</span>
                                <select
                                  value={player.fisico || 3}
                                  onChange={(e) => handleUpdatePlayerEvolution(player.id, 'fisico', e.target.value)}
                                  className="bg-slate-900 text-white rounded px-1 text-[10px]"
                                >
                                  {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}⭐</option>)}
                                </select>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400">Men:</span>
                                <select
                                  value={player.mental || 3}
                                  onChange={(e) => handleUpdatePlayerEvolution(player.id, 'mental', e.target.value)}
                                  className="bg-slate-900 text-white rounded px-1 text-[10px]"
                                >
                                  {[1,2,3,4,5].map(v => <option key={v} value={v}>{v}⭐</option>)}
                                </select>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB: Player Personal Reports */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-white">Informes Personales e Historial de Rendimiento</h2>
                <p className="text-xs text-slate-400">Analiza las notas del cuerpo técnico, convocatorias y evolución técnico-táctica de cada jugador</p>
              </div>

              {filteredPlayers.length === 0 ? (
                <div className="bg-slate-900 rounded-3xl p-8 text-center border border-slate-800 text-slate-500">
                  No hay jugadores disponibles en la categoría {selectedCategory} para generar informes.
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  
                  {/* Left Column: Player Selection List */}
                  <div className="bg-slate-900 rounded-3xl p-5 border border-slate-800 h-fit space-y-3">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">Selecciona Jugador</h3>
                    <div className="space-y-1 max-h-[450px] overflow-y-auto pr-1">
                      {filteredPlayers.map(p => (
                        <button
                          key={p.id}
                          onClick={() => setSelectedReportPlayerId(p.id)}
                          className={`w-full text-left p-3 rounded-2xl text-xs transition duration-200 flex flex-col ${
                            selectedReportPlayerId === p.id 
                              ? 'bg-[#800020] text-white font-black shadow-md' 
                              : 'bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-white'
                          }`}
                        >
                          <span className="font-bold">{p.apellido}, {p.nombre}</span>
                          <span className={`text-[9px] mt-1 uppercase font-mono ${selectedReportPlayerId === p.id ? 'text-rose-200' : 'text-slate-500'}`}>{p.posicion}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Comprehensive Player Dossier */}
                  {activeReportPlayer ? (
                    <div className="lg:col-span-3 space-y-6">
                      
                      {/* Player Profile Header Card */}
                      <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
                        <div>
                          <span className="text-[10px] bg-[#800020]/30 border border-[#800020]/60 px-3 py-1 rounded-md font-black text-rose-300 uppercase tracking-widest">
                            {activeReportPlayer.posicion}
                          </span>
                          <h3 className="text-2xl font-black text-white mt-2.5">
                            {activeReportPlayer.nombre} {activeReportPlayer.apellido}
                          </h3>
                          <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-2 text-xs text-slate-400">
                            <p>🎂 Nacimiento: <strong className="text-slate-200">{activeReportPlayer.nacimiento}</strong></p>
                            <p>📇 Identificación: <strong className="text-slate-200">{activeReportPlayer.dni || 'S/N'}</strong></p>
                            <p>📞 Contacto: <strong className="text-slate-200">{activeReportPlayer.celular || 'Sin celular'}</strong></p>
                            <p>📧 Email: <strong className="text-slate-200">{activeReportPlayer.email || 'Sin correo'}</strong></p>
                          </div>
                        </div>
                        <div className="bg-slate-950 px-5 py-3 rounded-2xl border border-slate-800 flex gap-4 text-center">
                          <div>
                            <span className="text-[9px] text-slate-500 font-bold block uppercase">Asistencia</span>
                            <span className="text-lg font-black text-emerald-400">{playerAttendanceStats.percent}%</span>
                          </div>
                          <div className="border-l border-slate-800 pl-4">
                            <span className="text-[9px] text-slate-500 font-bold block uppercase">Partidos Citado</span>
                            <span className="text-lg font-black text-[#ff4d6d]">{playerMatches.length}</span>
                          </div>
                        </div>
                      </div>

                      {/* Technical & Tactical Ratings + Notes Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* 4D Performance Evolution Chart Indicators */}
                        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 space-y-4 shadow-xl">
                          <h4 className="text-sm font-black text-white border-b border-slate-800 pb-2 flex items-center gap-2">
                            <span>⭐</span> Evolución Técnico-Táctica Actual
                          </h4>
                          
                          <div className="space-y-3.5">
                            <div>
                              <div className="flex justify-between text-xs font-bold mb-1">
                                <span className="text-slate-300">TÉCNICA INDIVIDUAL</span>
                                <span className="text-rose-400">{(activeReportPlayer.tecnica || 3)} / 5</span>
                              </div>
                              <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-red-800 to-[#800020] h-full" style={{ width: `${(activeReportPlayer.tecnica || 3) * 20}%` }}></div>
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-xs font-bold mb-1">
                                <span className="text-slate-300">INTELIGENCIA TÁCTICA</span>
                                <span className="text-rose-400">{(activeReportPlayer.tactica || 3)} / 5</span>
                              </div>
                              <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-red-800 to-[#800020] h-full" style={{ width: `${(activeReportPlayer.tactica || 3) * 20}%` }}></div>
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-xs font-bold mb-1">
                                <span className="text-slate-300">PREPARACIÓN FÍSICA</span>
                                <span className="text-rose-400">{(activeReportPlayer.fisico || 3)} / 5</span>
                              </div>
                              <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-red-800 to-[#800020] h-full" style={{ width: `${(activeReportPlayer.fisico || 3) * 20}%` }}></div>
                              </div>
                            </div>

                            <div>
                              <div className="flex justify-between text-xs font-bold mb-1">
                                <span className="text-slate-300">FACTORES MENTALES</span>
                                <span className="text-rose-400">{(activeReportPlayer.mental || 3)} / 5</span>
                              </div>
                              <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                                <div className="bg-gradient-to-r from-red-800 to-[#800020] h-full" style={{ width: `${(activeReportPlayer.mental || 3) * 20}%` }}></div>
                              </div>
                            </div>
                          </div>
                          
                          <p className="text-[10px] text-slate-500 leading-relaxed pt-2">
                            * Los valores de aptitud y evolución técnico-táctica pueden modificarse directamente editando la ficha del jugador en el módulo de planteles.
                          </p>
                        </div>

                        {/* Coach Observations Editor (Notes Area) */}
                        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl flex flex-col justify-between">
                          <div>
                            <h4 className="text-sm font-black text-white border-b border-slate-800 pb-2 mb-3 flex items-center gap-2">
                              <span>📝</span> Notas y Observaciones del Entrenador
                            </h4>
                            <textarea
                              disabled={currentUser.role === 'Deportista'}
                              value={tempNotes}
                              onChange={(e) => setTempNotes(e.target.value)}
                              placeholder="Escribe comentarios sobre entrenamientos, áreas a mejorar, conducta o notas de rendimiento deportivo de este deportista..."
                              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020] min-h-[160px] resize-none"
                            ></textarea>
                          </div>
                          {currentUser.role !== 'Deportista' && (
                            <button
                              onClick={handleSavePlayerNotes}
                              className="w-full bg-[#800020] hover:bg-[#990026] text-white py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition duration-200 mt-4 shadow-lg"
                            >
                              Guardar Notas e Informe
                            </button>
                          )}
                        </div>

                      </div>

                      {/* Matches Called Up List */}
                      <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl">
                        <h4 className="text-sm font-black text-white border-b border-slate-800 pb-2 mb-4 flex items-center gap-2">
                          <span>⚽</span> Partidos Convocados ({playerMatches.length})
                        </h4>
                        {playerMatches.length === 0 ? (
                          <p className="text-xs text-slate-500 py-4 text-center">El deportista no posee citaciones registradas en el calendario de competencias.</p>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
                            {playerMatches.map(match => (
                              <div key={match.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center">
                                <div>
                                  <span className="text-[8px] font-black bg-rose-950 border border-rose-800 text-rose-300 px-2 py-0.5 rounded-full uppercase mr-2">{match.tipo}</span>
                                  <h5 className="font-extrabold text-white mt-1.5 text-xs">AVL vs. {match.rival}</h5>
                                  <p className="text-[10px] text-slate-400 mt-0.5">📅 {match.fecha} | {match.localia}</p>
                                </div>
                                <span className="bg-[#800020]/20 text-[#ff4d6d] text-[10px] border border-[#800020]/50 font-black px-2.5 py-1 rounded-xl">Citado</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                    </div>
                  ) : (
                    <div className="lg:col-span-3 text-center text-slate-500 py-16 bg-slate-900 rounded-3xl border border-slate-800">
                      Selecciona un jugador del panel izquierdo para cargar su informe.
                    </div>
                  )}

                </div>
              )}
            </div>
          )}

          {/* TAB: Attendance Management */}
          {activeTab === 'attendance' && (
            <div className="space-y-6">
              
              <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-black text-white">Registro Diario de Asistencia</h2>
                    <p className="text-xs text-slate-400">Controla la presencia y analiza la evolución del presentismo del plantel</p>
                  </div>
                  <div className="flex items-center space-x-3 bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
                    <span className="text-[10px] uppercase font-black text-slate-400">Fecha:</span>
                    <input
                      type="date"
                      value={attendanceDate}
                      onChange={(e) => setAttendanceDate(e.target.value)}
                      className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none font-mono"
                    />
                  </div>
                </div>

                {filteredPlayers.length === 0 ? (
                  <div className="text-center py-10 text-slate-500 text-xs">
                    Debes inscribir jugadores en la categoría {selectedCategory} para tomar asistencia.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="py-3 px-4 font-black uppercase tracking-wider">Jugador</th>
                          <th className="py-3 px-4 font-black uppercase tracking-wider">Posición</th>
                          {currentUser.role !== 'Deportista' && <th className="py-3 px-4 font-black uppercase tracking-wider">Control de Estado</th>}
                          <th className="py-3 px-4 font-black uppercase tracking-wider">Asistencia Actual</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {filteredPlayers.map(player => {
                          const attRecord = attendance.find(a => a.playerId === player.id && a.date === attendanceDate);
                          return (
                            <tr key={player.id} className="hover:bg-slate-950/40">
                              <td className="py-3.5 px-4 font-bold text-white">
                                {player.apellido}, {player.nombre}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="bg-slate-950 px-2 py-1 rounded-md text-slate-400 font-mono text-[10px]">{player.posicion}</span>
                              </td>
                              {currentUser.role !== 'Deportista' && (
                                <td className="py-3.5 px-4">
                                  <div className="flex flex-wrap gap-1.5">
                                    {ATTENDANCE_STATUSES.map(stat => (
                                      <button
                                        key={stat.value}
                                        onClick={() => handleSetAttendance(player.id, stat.value)}
                                        className={`px-3 py-1.5 rounded-xl text-[10px] transition duration-200 font-extrabold uppercase ${
                                          attRecord?.status === stat.value 
                                            ? stat.color + ' ring-2 ring-white/20 scale-105' 
                                            : 'bg-slate-950 text-slate-400 hover:text-white hover:bg-slate-800'
                                        }`}
                                      >
                                        {stat.label}
                                      </button>
                                    ))}
                                  </div>
                                </td>
                              )}
                              <td className="py-3.5 px-4">
                                {attRecord ? (
                                  <span className={`px-2.5 py-1 rounded-md text-[9px] uppercase font-black ${
                                    attRecord.status === 'presente' ? 'bg-emerald-950 border border-emerald-800 text-emerald-300' :
                                    attRecord.status === 'ausente_aviso' ? 'bg-amber-950 border border-amber-800 text-amber-300' :
                                    attRecord.status === 'ausente_sin' ? 'bg-rose-950 border border-rose-800 text-rose-300' :
                                    'bg-indigo-950 border border-indigo-800 text-indigo-300'
                                  }`}>
                                    {ATTENDANCE_STATUSES.find(s => s.value === attRecord.status)?.label || 'Pendiente'}
                                  </span>
                                ) : (
                                  <span className="bg-slate-950 text-slate-500 border border-slate-800 px-2.5 py-1 rounded-md font-bold">No Tomado</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB: Physical & Medical Logs */}
          {activeTab === 'medical' && (
            <div className="space-y-6">
              
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-white">Salud y Rendimiento Físico</h2>
                  <p className="text-xs text-slate-400">Monitoreo médico, test físicos, control antropométrico y de peso</p>
                </div>
                {currentUser.role !== 'Deportista' && (
                  <button
                    onClick={() => setIsMedicalModalOpen(true)}
                    className="bg-[#800020] hover:bg-[#990026] text-white px-4 py-2.5 rounded-2xl text-xs font-black flex items-center transition shadow-lg"
                  >
                    <Icons.Plus />
                    <span>Nuevo Registro Físico/Médico</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="lg:col-span-2 bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl">
                  <h3 className="text-base font-black text-white mb-4 flex items-center">
                    🩺 Registro de Evaluaciones y Lesiones ({selectedCategory})
                  </h3>

                  {medicalLogs.length === 0 ? (
                    <div className="text-center py-16 text-slate-500 text-xs">
                      No se han registrado controles para esta categoría.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                      {medicalLogs.map(log => {
                        const player = players.find(p => p.id === log.playerId);
                        if (!player) return null;
                        
                        return (
                          <div key={log.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center">
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className={`text-[9px] uppercase font-black px-2.5 py-1 rounded-md text-white ${
                                  log.tipo === 'Lesión' ? 'bg-rose-900' : 'bg-teal-700'
                                }`}>
                                  {log.tipo}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">{log.fecha}</span>
                              </div>
                              <h4 className="text-base font-black text-white mt-2">
                                {player.nombre} {player.apellido}
                              </h4>
                              <p className="text-xs text-slate-300 mt-1">{log.descripcion}</p>
                              
                              {(log.peso || log.altura || log.testRendimiento) && (
                                <div className="mt-3 flex flex-wrap gap-3 text-[10px] bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                                  {log.peso && <span>⚖️ <strong>Peso:</strong> {log.peso} kg</span>}
                                  {log.altura && <span>📏 <strong>Estatura:</strong> {log.altura} m</span>}
                                  {log.testRendimiento && <span>⚡ <strong>Yo-Yo / Rendim:</strong> {log.testRendimiento}</span>}
                                </div>
                              )}
                            </div>

                            <div className="mt-4 md:mt-0 flex flex-col items-end">
                              {log.tipo === 'Lesión' && currentUser.role !== 'Deportista' && (
                                <>
                                  <span className="text-[9px] text-slate-400 mb-1.5 font-bold uppercase tracking-wider">Estado de Alta:</span>
                                  <div className="flex space-x-1">
                                    <button
                                      onClick={() => handleUpdateMedicalStatus(log.id, 'Alta')}
                                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition ${
                                        log.estado === 'Alta' 
                                          ? 'bg-emerald-600 text-white' 
                                          : 'bg-slate-900 text-slate-400 hover:text-white'
                                      }`}
                                    >
                                      Dado de Alta
                                    </button>
                                    <button
                                      onClick={() => handleUpdateMedicalStatus(log.id, 'Activo')}
                                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition ${
                                        log.estado === 'Activo' 
                                          ? 'bg-rose-600 text-white' 
                                          : 'bg-slate-900 text-slate-400 hover:text-white'
                                      }`}
                                    >
                                      En Tratamiento
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 space-y-4">
                  <h3 className="text-base font-black text-white border-b border-slate-800 pb-3">
                    🍏 Nutrición Deportiva AVL
                  </h3>
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-[11px] space-y-2">
                    <span className="font-extrabold text-[#ff4d6d] block uppercase tracking-wider text-[9px]">Hidratación Pre-Competencia</span>
                    <p className="text-slate-300">Consumo de 500ml de bebida isotónica 2 horas antes de cada partido. Evitar gaseosas 48 horas antes.</p>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-[11px] space-y-2">
                    <span className="font-extrabold text-[#ff4d6d] block uppercase tracking-wider text-[9px]">Recuperación Post-Partido</span>
                    <p className="text-slate-300">Carbohidratos de asimilación rápida dentro de la primera hora (frutas, arroz, pastas) y proteína magra.</p>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-[11px] space-y-2">
                    <span className="font-extrabold text-teal-400 block uppercase tracking-wider text-[9px]">Monitoreo de Masa Corporal</span>
                    <p className="text-slate-300">Chequeos bimensuales obligatorios de masa muscular y grasa corporal con el nutricionista de AVL.</p>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB: Tactics Board */}
          {activeTab === 'tactics' && (
            <div className="space-y-6">
              
              <div>
                <h2 className="text-xl md:text-2xl font-black text-white">Pizarra Táctica de {selectedCategory}</h2>
                <p className="text-xs text-slate-400">Arraiga y diseña la formación técnica en el campo interactivo</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                
                <div className="bg-slate-900 rounded-3xl p-5 border border-slate-800">
                  <h3 className="text-xs font-black text-slate-400 mb-3 uppercase tracking-widest">Jugadores Disponibles</h3>
                  <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                    {filteredPlayers.map(p => (
                      <div key={p.id} className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-extrabold text-white">{p.nombre} {p.apellido}</p>
                          <span className="text-[9px] text-slate-400 uppercase font-mono">{p.posicion}</span>
                        </div>
                        <span className="bg-rose-950 border border-rose-900 text-rose-300 px-2 py-0.5 rounded text-[9px] font-black">
                          TEC {p.tecnica || 3}⭐
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-3 bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl flex flex-col items-center">
                  <div className="w-full flex justify-between items-center mb-4">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Esquema Base (4-3-3 o 4-4-2)</span>
                    <span className="text-xs bg-slate-950 text-rose-400 px-3 py-1 rounded-full border border-slate-800 font-bold">Simulador Visual AVL</span>
                  </div>

                  <div className="relative w-full max-w-2xl h-[450px] bg-emerald-800 rounded-3xl border-4 border-slate-200/50 shadow-inner overflow-hidden flex flex-col justify-between p-4" style={{ backgroundImage: 'radial-gradient(circle, #065f46 20%, #047857 80%)' }}>
                    
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-full h-0.5 bg-slate-200/30"></div>
                      <div className="absolute w-32 h-32 border-2 border-slate-200/30 rounded-full"></div>
                    </div>

                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-20 border-b-2 border-x-2 border-slate-200/30 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-20 border-t-2 border-x-2 border-slate-200/30 pointer-events-none"></div>

                    <div className="relative z-10 w-full h-full flex flex-col justify-between py-2 text-center">
                      
                      <div className="flex justify-around">
                        <div className="bg-slate-900/90 text-white w-20 p-2 rounded-xl border border-[#800020] shadow-md text-[10px]">
                          <span className="block font-bold">Extremo Izq</span>
                          <span className="text-rose-400 font-bold">Atacante</span>
                        </div>
                        <div className="bg-[#800020] text-white w-20 p-2 rounded-xl border border-red-500/50 shadow-md text-[10px]">
                          <span className="block font-bold">Delantero 9</span>
                          <span className="text-red-200 font-bold">Goleador</span>
                        </div>
                        <div className="bg-slate-900/90 text-white w-20 p-2 rounded-xl border border-[#800020] shadow-md text-[10px]">
                          <span className="block font-bold">Extremo Der</span>
                          <span className="text-rose-400 font-bold">Velocista</span>
                        </div>
                      </div>

                      <div className="flex justify-around">
                        <div className="bg-slate-900/90 text-white w-20 p-2 rounded-xl border border-slate-700 shadow-md text-[10px]">
                          <span className="block font-bold">Volante Of</span>
                          <span className="text-slate-400 font-bold">Creación</span>
                        </div>
                        <div className="bg-slate-900/90 text-white w-20 p-2 rounded-xl border border-slate-700 shadow-md text-[10px]">
                          <span className="block font-bold">Pivote Def</span>
                          <span className="text-slate-400 font-bold">Recuperador</span>
                        </div>
                        <div className="bg-slate-900/90 text-white w-20 p-2 rounded-xl border border-slate-700 shadow-md text-[10px]">
                          <span className="block font-bold">Volante Mixto</span>
                          <span className="text-slate-400 font-bold">Tránsito</span>
                        </div>
                      </div>

                      <div className="flex justify-around">
                        <div className="bg-slate-900/90 text-white w-20 p-2 rounded-xl border border-slate-700 shadow-md text-[10px]">
                          <span className="block font-bold">Lateral Izq</span>
                          <span className="text-slate-400 font-bold">Proyección</span>
                        </div>
                        <div className="bg-slate-900/90 text-white w-20 p-2 rounded-xl border border-slate-700 shadow-md text-[10px]">
                          <span className="block font-bold">Central</span>
                          <span className="text-slate-400 font-bold">Zaga</span>
                        </div>
                        <div className="bg-slate-900/90 text-white w-20 p-2 rounded-xl border border-slate-700 shadow-md text-[10px]">
                          <span className="block font-bold">Central</span>
                          <span className="text-slate-400 font-bold">Líbero</span>
                        </div>
                        <div className="bg-slate-900/90 text-white w-20 p-2 rounded-xl border border-slate-700 shadow-md text-[10px]">
                          <span className="block font-bold">Lateral Der</span>
                          <span className="text-slate-400 font-bold">Proyección</span>
                        </div>
                      </div>

                      <div className="flex justify-center">
                        <div className="bg-yellow-600/90 text-white w-20 p-2 rounded-xl border border-yellow-500/50 shadow-md text-[10px]">
                          <span className="block font-bold">Arquero</span>
                          <span className="text-yellow-200 font-bold">Cerrojo</span>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB: Competitions Calendar */}
          {activeTab === 'calendar' && (
            <div className="space-y-6">
              
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-white">Calendario de Competencias y Convocatorias</h2>
                  <p className="text-xs text-slate-400">Organiza los partidos de liga, torneos amistosos y cita a tus jugadores</p>
                </div>
                {currentUser.role !== 'Deportista' && (
                  <button
                    onClick={() => {
                      setMatchForm(prev => ({ ...prev, categoria: selectedCategory }));
                      setIsMatchModalOpen(true);
                    }}
                    className="bg-[#800020] hover:bg-[#990026] text-white px-4 py-2.5 rounded-2xl text-xs font-black flex items-center transition shadow-lg"
                  >
                    <Icons.Plus />
                    <span>Programar Encuentro</span>
                  </button>
                )}
              </div>

              {matches.filter(m => m.categoria === selectedCategory).length === 0 ? (
                <div className="bg-slate-900 text-center py-16 text-slate-500 rounded-3xl border border-slate-800 shadow-xl">
                  <p className="text-xs">No hay partidos agendados para la categoría {selectedCategory}</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {matches.filter(m => m.categoria === selectedCategory).map(match => (
                    <div key={match.id} className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl">
                      
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-4 mb-4 gap-4">
                        <div>
                          <span className="text-[9px] bg-[#800020] border border-red-500/20 text-white px-3 py-1 rounded-md font-black uppercase tracking-widest mr-2">
                            {match.tipo}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{match.localia}</span>
                          <h3 className="text-xl font-black text-white mt-1.5">AVL vs. {match.rival}</h3>
                          <p className="text-xs text-slate-400 mt-1">📅 Fecha: {match.fecha} | ⏰ Hora: {match.hora} hs</p>
                        </div>
                        <div className="bg-slate-950 px-4 py-2.5 rounded-2xl text-right border border-slate-800">
                          <span className="text-[9px] text-slate-400 block font-bold uppercase">Convocados Totales</span>
                          <span className="text-lg font-black text-[#ff4d6d]">{match.convocatoria?.length || 0} Jugadores</span>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                          📋 Convocados Citados ({selectedCategory})
                        </h4>

                        {filteredPlayers.length === 0 ? (
                          <p className="text-xs text-slate-500">Inscribe deportistas en esta categoría para convocarlos.</p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                            {filteredPlayers.map(player => {
                              const isCalledUp = (match.convocatoria || []).includes(player.id);
                              return (
                                <button
                                  key={player.id}
                                  disabled={currentUser.role === 'Deportista'}
                                  onClick={() => handleToggleCallUp(match.id, player.id)}
                                  className={`p-3 rounded-2xl text-xs font-bold text-left border transition duration-200 disabled:opacity-90 ${
                                    isCalledUp 
                                      ? 'bg-[#800020]/30 border-[#800020] text-white ring-2 ring-[#800020]' 
                                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
                                  }`}
                                >
                                  <div className="truncate font-black">{player.nombre} {player.apellido}</div>
                                  <span className="text-[9px] text-slate-500 block mt-1 uppercase">{player.posicion}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* TAB: Admin Users Management */}
          {activeTab === 'users-management' && currentUser.role === 'Administrador' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-white">Gestión de Usuarios AVL</h2>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider text-amber-500">Zona Exclusiva de Administrador</p>
              </div>

              <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl">
                <h3 className="text-base font-black text-white mb-4">Usuarios Registrados y Solicitudes</h3>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-4 font-black uppercase tracking-wider">Nombre</th>
                        <th className="py-3 px-4 font-black uppercase tracking-wider">Email</th>
                        <th className="py-3 px-4 font-black uppercase tracking-wider">Rol de Acceso</th>
                        <th className="py-3 px-4 font-black uppercase tracking-wider">Estado de Cuenta</th>
                        <th className="py-3 px-4 font-black uppercase tracking-wider">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {allUsers.map(usr => (
                        <tr key={usr.uid} className="hover:bg-slate-950/40">
                          <td className="py-3.5 px-4 font-bold text-white">{usr.nombre}</td>
                          <td className="py-3.5 px-4 font-mono">{usr.email}</td>
                          <td className="py-3.5 px-4">
                            <select
                              value={usr.role}
                              disabled={usr.uid === currentUser.uid}
                              onChange={(e) => handleChangeUserRole(usr.uid, e.target.value)}
                              className="bg-slate-950 border border-slate-800 text-xs rounded-lg p-1.5 font-bold text-white focus:outline-none"
                            >
                              <option value="Administrador">Administrador</option>
                              <option value="Entrenador">Entrenador</option>
                              <option value="Deportista">Deportista</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4">
                            {usr.approved ? (
                              <span className="bg-emerald-950 border border-emerald-800 text-emerald-300 px-2 py-1 rounded text-[10px] font-black uppercase">
                                Activa / Aprobada
                              </span>
                            ) : (
                              <span className="bg-amber-950 border border-amber-800 text-amber-300 px-2 py-1 rounded text-[10px] font-black uppercase animate-pulse">
                                Pendiente de Aprobación
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 space-x-2">
                            {!usr.approved && (
                              <button
                                onClick={() => handleApproveUser(usr.uid)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-2.5 py-1 rounded text-[10px] uppercase transition"
                              >
                                Aprobar Acceso
                              </button>
                            )}
                            {usr.uid !== currentUser.uid && (
                              <button
                                onClick={() => handleDeleteUser(usr.uid)}
                                className="bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold px-2.5 py-1 rounded text-[10px] uppercase transition"
                              >
                                Eliminar
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* --- POPUP MODALS SECTION --- */}

      {/* 1. Player inscription Modal */}
      {isPlayerModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">Inscripción de Deportista AVL</h3>
              <button onClick={() => setIsPlayerModalOpen(false)} className="text-slate-400 hover:text-white text-lg">✕</button>
            </div>

            <form onSubmit={handleAddPlayer} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={playerForm.nombre}
                    onChange={(e) => setPlayerForm({...playerForm, nombre: e.target.value})}
                    placeholder="Ej. Juan"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Apellido *</label>
                  <input
                    type="text"
                    required
                    value={playerForm.apellido}
                    onChange={(e) => setPlayerForm({...playerForm, apellido: e.target.value})}
                    placeholder="Ej. Pérez"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Fecha Nacimiento *</label>
                  <input
                    type="date"
                    required
                    value={playerForm.nacimiento}
                    onChange={(e) => setPlayerForm({...playerForm, nacimiento: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">DNI / ID *</label>
                  <input
                    type="text"
                    required
                    value={playerForm.dni}
                    onChange={(e) => setPlayerForm({...playerForm, dni: e.target.value})}
                    placeholder="DNI del deportista"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Posición</label>
                  <select
                    value={playerForm.posicion}
                    onChange={(e) => setPlayerForm({...playerForm, posicion: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020]"
                  >
                    <option value="Arquero">Arquero</option>
                    <option value="Defensor Central">Defensor Central</option>
                    <option value="Lateral">Lateral</option>
                    <option value="Mediocampista">Mediocampista</option>
                    <option value="Delantero">Delantero</option>
                    <option value="Extremo">Extremo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Categoría Asignada</label>
                  <select
                    value={playerForm.categoria}
                    onChange={(e) => setPlayerForm({...playerForm, categoria: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#800020]"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Celular de Contacto</label>
                  <input
                    type="tel"
                    value={playerForm.celular}
                    onChange={(e) => setPlayerForm({...playerForm, celular: e.target.value})}
                    placeholder="Número telefónico"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Email</label>
                  <input
                    type="email"
                    value={playerForm.email}
                    onChange={(e) => setPlayerForm({...playerForm, email: e.target.value})}
                    placeholder="correo@ejemplo.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-2">
                <button
                  type="submit"
                  className="w-full bg-[#800020] hover:bg-[#990026] text-white p-3 rounded-xl text-xs font-black transition uppercase"
                >
                  Inscribir y Sincronizar
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlayerModalOpen(false)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 p-3 rounded-xl text-xs font-bold transition"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Staff inscription Modal */}
      {isStaffModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">Agregar Cuerpo Técnico AVL</h3>
              <button onClick={() => setIsStaffModalOpen(false)} className="text-slate-400 hover:text-white text-lg">✕</button>
            </div>

            <form onSubmit={handleAddStaff} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={staffForm.nombre}
                    onChange={(e) => setStaffForm({...staffForm, nombre: e.target.value})}
                    placeholder="Ej. Carlos"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Apellido *</label>
                  <input
                    type="text"
                    required
                    value={staffForm.apellido}
                    onChange={(e) => setStaffForm({...staffForm, apellido: e.target.value})}
                    placeholder="Ej. Bianchi"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Rol Técnico</label>
                  <select
                    value={staffForm.rol}
                    onChange={(e) => setStaffForm({...staffForm, rol: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Director Técnico">Director Técnico</option>
                    <option value="Ayudante de Campo">Ayudante de Campo</option>
                    <option value="Preparador Físico">Preparador Físico</option>
                    <option value="Kinesiólogo">Kinesiólogo</option>
                    <option value="Médico Deportólogo">Médico Deportólogo</option>
                    <option value="Nutricionista">Nutricionista</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Categoría Asignada</label>
                  <select
                    value={staffForm.categoria}
                    onChange={(e) => setStaffForm({...staffForm, categoria: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Celular</label>
                  <input
                    type="tel"
                    value={staffForm.celular}
                    onChange={(e) => setStaffForm({...staffForm, celular: e.target.value})}
                    placeholder="Número telefónico"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Email</label>
                  <input
                    type="email"
                    value={staffForm.email}
                    onChange={(e) => setStaffForm({...staffForm, email: e.target.value})}
                    placeholder="staff@avl.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-2">
                <button
                  type="submit"
                  className="w-full bg-[#800020] hover:bg-[#990026] text-white p-3 rounded-xl text-xs font-black transition uppercase"
                >
                  Registrar Miembro
                </button>
                <button
                  type="button"
                  onClick={() => setIsStaffModalOpen(false)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 p-3 rounded-xl text-xs font-bold transition"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Physical & Medical Test log Modal */}
      {isMedicalModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">Nuevo Registro de Rendimiento y Salud</h3>
              <button onClick={() => setIsMedicalModalOpen(false)} className="text-slate-400 hover:text-white text-lg">✕</button>
            </div>

            <form onSubmit={handleAddMedicalLog} className="space-y-3">
              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Deportista *</label>
                <select
                  required
                  value={medicalForm.playerId}
                  onChange={(e) => setMedicalForm({...medicalForm, playerId: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                >
                  <option value="">-- Seleccionar Jugador --</option>
                  {filteredPlayers.map(p => (
                    <option key={p.id} value={p.id}>{p.apellido}, {p.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Tipo de Registro</label>
                  <select
                    value={medicalForm.tipo}
                    onChange={(e) => setMedicalForm({...medicalForm, tipo: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Lesión">Lesión / Parte Médico</option>
                    <option value="Control de Peso">Control de Peso / Nutrición</option>
                    <option value="Test Físico">Test Físico / Rendimiento</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Fecha del Chequeo</label>
                  <input
                    type="date"
                    required
                    value={medicalForm.fecha}
                    onChange={(e) => setMedicalForm({...medicalForm, fecha: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Peso (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Ej. 75.4"
                    value={medicalForm.peso}
                    onChange={(e) => setMedicalForm({...medicalForm, peso: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Estatura (m)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Ej. 1.82"
                    value={medicalForm.altura}
                    onChange={(e) => setMedicalForm({...medicalForm, altura: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Test Físico</label>
                  <input
                    type="text"
                    placeholder="Ej. YoYo: Niv 17"
                    value={medicalForm.testRendimiento}
                    onChange={(e) => setMedicalForm({...medicalForm, testRendimiento: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Descripción / Diagnóstico *</label>
                <textarea
                  required
                  rows="3"
                  value={medicalForm.descripcion}
                  onChange={(e) => setMedicalForm({...medicalForm, descripcion: e.target.value})}
                  placeholder="Ej. Diagnóstico médico o detalles de rendimiento..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                ></textarea>
              </div>

              <div className="pt-4 flex gap-2">
                <button
                  type="submit"
                  className="w-full bg-[#800020] hover:bg-[#990026] text-white p-3 rounded-xl text-xs font-black transition uppercase"
                >
                  Guardar Evaluación
                </button>
                <button
                  type="button"
                  onClick={() => setIsMedicalModalOpen(false)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 p-3 rounded-xl text-xs font-bold transition"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Match and Tournament competition scheduler Modal */}
      {isMatchModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">Programar Próximo Partido AVL</h3>
              <button onClick={() => setIsMatchModalOpen(false)} className="text-slate-400 hover:text-white text-lg">✕</button>
            </div>

            <form onSubmit={handleAddMatch} className="space-y-3">
              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Club Rival *</label>
                <input
                  type="text"
                  required
                  value={matchForm.rival}
                  onChange={(e) => setMatchForm({...matchForm, rival: e.target.value})}
                  placeholder="Ej. Club Atlético San Martín"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Fecha *</label>
                  <input
                    type="date"
                    required
                    value={matchForm.fecha}
                    onChange={(e) => setMatchForm({...matchForm, fecha: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Hora *</label>
                  <input
                    type="time"
                    required
                    value={matchForm.hora}
                    onChange={(e) => setMatchForm({...matchForm, hora: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Tipo Competición</label>
                  <select
                    value={matchForm.tipo}
                    onChange={(e) => setMatchForm({...matchForm, tipo: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Partido Oficial">Partido de Liga (Oficial)</option>
                    <option value="Amistoso">Partido de Preparación (Amistoso)</option>
                    <option value="Copa">Copa Nacional / Provincial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Condición</label>
                  <select
                    value={matchForm.localia}
                    onChange={(e) => setMatchForm({...matchForm, localia: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                  >
                    <option value="Local">Local (Estadio AVL)</option>
                    <option value="Visitante">Visitante</option>
                    <option value="Neutral">Cancha Neutral</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Categoría Citada</label>
                <select
                  value={matchForm.categoria}
                  onChange={(e) => setMatchForm({...matchForm, categoria: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none"
                >
                  {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div className="pt-4 flex gap-2">
                <button
                  type="submit"
                  className="w-full bg-[#800020] hover:bg-[#990026] text-white p-3 rounded-xl text-xs font-black transition uppercase"
                >
                  Agendar Partido
                </button>
                <button
                  type="button"
                  onClick={() => setIsMatchModalOpen(false)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 p-3 rounded-xl text-xs font-bold transition"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}