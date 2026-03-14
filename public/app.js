// ============================================
// CONFIGURACIÓN FIREBASE
// ============================================
const firebaseConfig = {
    apiKey: "AIzaSyA9u0Bft11_zdq1z0eEPsoPT6dOHYeNuHU",
    authDomain: "edutrack-school.firebaseapp.com",
    projectId: "edutrack-school",
    storageBucket: "edutrack-school.firebasestorage.app",
    messagingSenderId: "195762522347",
    appId: "1:195762522347:web:99b4d2034f7f05048296ae"
};

// ============================================
// ESTADO GLOBAL DE LA APLICACIÓN
// ============================================
const AppState = {
    currentUser: null,
    userData: null,
    isLoading: false,
    userRole: null,
    firebaseInitialized: false,
    db: null,
    auth: null
};

// ============================================
// INICIALIZAR FIREBASE
// ============================================
const initializeFirebase = async () => {
    try {
        console.log("🔄 Inicializando Firebase...");
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }
        AppState.db = firebase.firestore();
        AppState.auth = firebase.auth();
        await AppState.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
        AppState.firebaseInitialized = true;
        console.log("✅ Firebase inicializado");
        return true;
    } catch (error) {
        console.error("❌ Error Firebase:", error);
        return false;
    }
};

// ============================================
// POPUP MANAGER 
// ============================================
const PopupManager = {
    show: async (title, message, type = 'info') => {
        return new Promise((resolve) => {
            let popupOverlay = document.getElementById('popup-overlay');
            if (!popupOverlay) {
                popupOverlay = document.createElement('div');
                popupOverlay.id = 'popup-overlay';
                popupOverlay.className = 'popup-overlay';
                popupOverlay.style.cssText = 'display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); backdrop-filter: blur(5px); z-index: 9999; align-items: center; justify-content: center;';
                popupOverlay.innerHTML = `
                    <div class="popup-container aero-card" style="max-width: 400px; width: 90%; background: white; border-radius: 16px; padding: 30px; text-align: center;">
                        <div class="popup-header"><i id="popup-icon" class="fas fa-info-circle" style="font-size: 4rem; color: var(--primary-green);"></i><h3 id="popup-title" style="font-size: 1.8rem; margin: 15px 0 5px; color: #1B5E20;">Título</h3></div>
                        <div class="popup-body"><p id="popup-message" style="color: #333; line-height: 1.6; font-size: 1.1rem;">Mensaje</p></div>
                        <div class="popup-footer"><button id="popup-ok" class="aero-button" style="background: var(--primary-green); color: white; border: none; padding: 12px 40px; border-radius: 40px; font-size: 1rem; font-weight: 600; cursor: pointer; box-shadow: 0 4px 0 #1B5E20;">Aceptar</button></div>
                    </div>
                `;
                document.body.appendChild(popupOverlay);
            }
            const popupTitle = document.getElementById('popup-title');
            const popupMessage = document.getElementById('popup-message');
            const popupIcon = document.getElementById('popup-icon');
            const popupOk = document.getElementById('popup-ok');
            if (!popupTitle || !popupMessage || !popupIcon || !popupOk) { alert(`${title}: ${message}`); resolve(true); return; }
            const config = { success: { icon: 'fas fa-check-circle', color: '#51cf66' }, error: { icon: 'fas fa-times-circle', color: '#ff6b6b' }, warning: { icon: 'fas fa-exclamation-circle', color: '#ffd43b' }, info: { icon: 'fas fa-info-circle', color: '#4CAF50' } };
            const { icon, color } = config[type] || config.info;
            popupTitle.textContent = title; popupMessage.textContent = message; popupIcon.className = icon; popupIcon.style.color = color;
            popupOverlay.style.display = 'flex';
            const handleClose = () => { popupOverlay.style.display = 'none'; popupOk.removeEventListener('click', handleClose); resolve(true); };
            popupOk.addEventListener('click', handleClose);
        });
    },
    showConfirmation: async (title, message, confirmText = 'Confirmar', cancelText = 'Cancelar') => {
        return new Promise((resolve) => {
            let popupOverlay = document.getElementById('popup-overlay');
            if (!popupOverlay) {
                popupOverlay = document.createElement('div');
                popupOverlay.id = 'popup-overlay';
                popupOverlay.className = 'popup-overlay';
                popupOverlay.style.cssText = 'display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); backdrop-filter: blur(5px); z-index: 9999; align-items: center; justify-content: center;';
                popupOverlay.innerHTML = `
                    <div class="popup-container aero-card" style="max-width: 400px; width: 90%; background: white; border-radius: 16px; padding: 30px; text-align: center;">
                        <div class="popup-header"><i id="popup-icon" class="fas fa-question-circle" style="font-size: 4rem; color: #FFB74D;"></i><h3 id="popup-title" style="font-size: 1.8rem; margin: 15px 0 5px; color: #1B5E20;">Título</h3></div>
                        <div class="popup-body"><p id="popup-message" style="color: #333; line-height: 1.6; font-size: 1.1rem;">Mensaje</p></div>
                        <div class="popup-footer" style="display: flex; gap: 15px; justify-content: center;">
                            <button id="popup-cancel" class="aero-button secondary" style="background: #f1f3f5; color: #333; border: none; padding: 12px 25px; border-radius: 40px; font-size: 1rem; font-weight: 600; cursor: pointer;">${cancelText}</button>
                            <button id="popup-confirm" class="aero-button" style="background: var(--primary-green); color: white; border: none; padding: 12px 25px; border-radius: 40px; font-size: 1rem; font-weight: 600; cursor: pointer; box-shadow: 0 4px 0 #1B5E20;">${confirmText}</button>
                        </div>
                    </div>
                `;
                document.body.appendChild(popupOverlay);
            }
            const popupTitle = document.getElementById('popup-title');
            const popupMessage = document.getElementById('popup-message');
            const popupCancel = document.getElementById('popup-cancel');
            const popupConfirm = document.getElementById('popup-confirm');
             if (!popupTitle || !popupMessage || !popupCancel || !popupConfirm) { const result = confirm(`${title}\n${message}`); resolve(result); return; }
            popupTitle.textContent = title; popupMessage.textContent = message;
            popupOverlay.style.display = 'flex';
            const handleConfirm = () => { popupOverlay.style.display = 'none'; popupConfirm.removeEventListener('click', handleConfirm); popupCancel.removeEventListener('click', handleCancel); resolve(true); };
            const handleCancel = () => { popupOverlay.style.display = 'none'; popupConfirm.removeEventListener('click', handleConfirm); popupCancel.removeEventListener('click', handleCancel); resolve(false); };
            popupConfirm.addEventListener('click', handleConfirm); popupCancel.addEventListener('click', handleCancel);
        });
    }
};

// ============================================
// NOTIFICATION MANAGER 
// ============================================
const NotificationManager = {
    createNotification: async (usuarioId, tipo, titulo, mensaje, datosRelacionados = {}) => {
        if (!usuarioId) return;
        try {
            await AppState.db.collection('notificaciones').add({ usuarioId, tipo, titulo, mensaje, leida: false, fechaCreacion: new Date(), datosRelacionados });
            if (usuarioId === AppState.currentUser?.uid) { NotificationManager.updateNotificationBadge(); }
        } catch (error) { console.error("Error creando notificación:", error); }
    },
    loadNotifications: async () => { /* ... */ },
    updateNotificationBadge: async () => { /* ... */ },
    markAsRead: async (notificacionId) => { /* ... */ },
    markAllAsRead: async () => { /* ... */ }
};

// ============================================
// AUTH MANAGER 
// ============================================
const AuthManager = {
    async findUserByEmail(email) {
        const collections = ['admins', 'profesores', 'estudiantes'];
        for (const col of collections) {
            const snapshot = await AppState.db.collection(col).where('email', '==', email).get();
            if (!snapshot.empty) {
                return { ...snapshot.docs[0].data(), id: snapshot.docs[0].id, rol: col.slice(0, -1) };
            }
        }
        return null;
    },
    async findUserByCi(ci) {
        const collections = ['admins', 'profesores', 'estudiantes'];
        for (const col of collections) {
            const snapshot = await AppState.db.collection(col).where('ci', '==', ci).get();
            if (!snapshot.empty) {
                return { ...snapshot.docs[0].data(), id: snapshot.docs[0].id, rol: col.slice(0, -1) };
            }
        }
        return null;
    },

    login: async (ci, password) => {
        try {
            const userData = await AuthManager.findUserByCi(ci);
            if (!userData) {
                return { success: false, error: { code: 'auth/user-not-found', message: 'Usuario no encontrado' } };
            }
            if (userData.activo === false) {
                return { success: false, error: { code: 'auth/user-disabled', message: 'Usuario desactivado' } };
            }

            const userCredential = await AppState.auth.signInWithEmailAndPassword(userData.email, password);
            
            AppState.currentUser = userCredential.user;
            AppState.userData = userData;
            AppState.userRole = userData.rol;

            return { success: true, user: userCredential.user, userData, role: userData.rol };
        } catch (error) {
            console.error("Error login:", error);
            return { success: false, error };
        }
    },

    register: async (userData) => {
        await PopupManager.show('Registro no disponible', 'Solo un administrador puede crear cuentas.', 'warning');
        return { success: false, error: 'Registro deshabilitado' };
    },

    logout: async () => {
        try {
            await AppState.auth.signOut();
            AppState.currentUser = null;
            AppState.userData = null;
            AppState.userRole = null;
            return { success: true };
        } catch (error) {
            console.error("Error logout:", error);
            return { success: false, error };
        }
    },

    createUserByAdmin: async (userData) => {
        const { nombre, ci, email, password, rol, phone, address, birthday, degree, grade } = userData;
        try {
            const existingUser = await AuthManager.findUserByCi(ci) || await AuthManager.findUserByEmail(email);
            if (existingUser) {
                return { success: false, error: 'CI o Email ya existe' };
            }

            const userCredential = await AppState.auth.createUserWithEmailAndPassword(email, password || '123456');
            const uid = userCredential.user.uid;

            const userProfile = {
                nombre, ci, email, 
                phone: phone || '', 
                address: address || '', 
                birthday: birthday || null,
                fechaRegistro: new Date(),
                activo: true,
                creadoPor: AppState.currentUser?.uid || uid
            };

            let collectionName = '';
            switch (rol) {
                case 'admin':
                    collectionName = 'admins';
                    break;
                case 'profesor':
                    collectionName = 'profesores';
                    userProfile.degree = degree || '';
                    userProfile.materiasAsignadas = [];
                    break;
                case 'estudiante':
                    collectionName = 'estudiantes';
                    userProfile.grade = grade || null;
                    break;
                default: 
                    return { success: false, error: 'Rol inválido' };
            }

            await AppState.db.collection(collectionName).doc(uid).set(userProfile);
            return { success: true, uid };

        } catch (error) {
            console.error("Error creando usuario por admin:", error);
            return { success: false, error: error.message };
        }
    },

    updateUser: async (userId, userData, rol) => {
        try {
            const collectionName = rol + 's';
            await AppState.db.collection(collectionName).doc(userId).update(userData);
            return { success: true };
        } catch (error) {
            console.error("Error actualizando usuario:", error);
            return { success: false, error };
        }
    },

    deactivateUser: async (userId, rol) => {
        try {
            const collectionName = rol + 's';
            await AppState.db.collection(collectionName).doc(userId).update({ activo: false });
            return { success: true };
        } catch (error) {
            console.error("Error desactivando usuario:", error);
            return { success: false, error };
        }
    },
    activateUser: async (userId, rol) => {
        try {
            const collectionName = rol + 's';
            await AppState.db.collection(collectionName).doc(userId).update({ activo: true });
            return { success: true };
        } catch (error) {
            console.error("Error activando usuario:", error);
            return { success: false, error };
        }
    }
};

// ============================================
// FUNCIÓN PARA CREAR EL PRIMER ADMINISTRADOR
// ============================================
window.createFirstAdmin = async function() {
    try {
        console.log("🚀 Creando primer administrador...");
        
        const adminsSnapshot = await AppState.db.collection('admins').limit(1).get();
        
        if (!adminsSnapshot.empty) {
            console.log("✅ Ya existen administradores.");
            PopupManager.show('Info', 'Ya existe un administrador en el sistema', 'info');
            return { success: false, message: "Ya hay admins" };
        }
        
        const adminData = {
            nombre: "Administrador Sistema",
            ci: "00000000",
            email: "admin@edutrack.com",
            password: "123456",
            rol: "admin"
        };
        
        console.log("Paso 1: Creando en Authentication...");
        const userCredential = await AppState.auth.createUserWithEmailAndPassword(
            adminData.email, 
            adminData.password
        );
        const uid = userCredential.user.uid;
        console.log("✅ Usuario Auth creado:", uid);
        
        console.log("Paso 2: Creando perfil en Firestore...");
        const adminProfile = {
            nombre: adminData.nombre,
            ci: adminData.ci,
            email: adminData.email,
            phone: '',
            address: '',
            birthday: null,
            activo: true,
            fechaRegistro: new Date(),
            creadoPor: uid
        };
        
        await AppState.db.collection('admins').doc(uid).set(adminProfile);
        console.log("✅ Perfil de admin guardado en Firestore");
        
        const mensaje = 'Admin creado: admin@edutrack.com / 123456 (Cédula: 00000000)';
        console.log("\n🎉 " + mensaje);
        
        await PopupManager.show('✅ Sistema Inicializado', mensaje, 'success');
        
        return { success: true, uid };
        
    } catch (error) {
        console.error("❌ Error creando admin:", error);
        
        if (error.code === 'auth/email-already-in-use') {
            console.log("⚠️ El email ya existe. Intentando crear el perfil en Firestore...");
            
            try {
                const userCredential = await AppState.auth.signInWithEmailAndPassword(
                    "admin@edutrack.com", 
                    "123456"
                );
                const uid = userCredential.user.uid;
                
                const adminProfile = {
                    nombre: "Administrador Sistema",
                    ci: "00000000",
                    email: "admin@edutrack.com",
                    phone: '',
                    address: '',
                    birthday: null,
                    activo: true,
                    fechaRegistro: new Date(),
                    creadoPor: uid
                };
                
                await AppState.db.collection('admins').doc(uid).set(adminProfile);
                console.log("✅ Perfil de admin creado en Firestore");
                
                await PopupManager.show('✅ Admin Existente', 'El admin ya existía. Perfil creado en Firestore.', 'success');
                return { success: true, uid };
                
            } catch (loginError) {
                console.error("No se pudo iniciar sesión:", loginError);
                await PopupManager.show('Error', 'El email ya existe pero no se pudo crear el perfil', 'error');
            }
        }
        
        await PopupManager.show('Error', 'No se pudo crear el admin: ' + error.message, 'error');
        return { success: false, error: error.message };
    }
};

// ============================================
// GRADE MANAGER 
// ============================================
const GradeManager = {
    async createGrade(name) {
        try {
            await AppState.db.collection('grados').add({ name, createdAt: new Date() });
            await PopupManager.show('Éxito', 'Grado creado correctamente', 'success');
            return { success: true };
        } catch (error) {
            console.error("Error creando grado:", error);
            PopupManager.show('Error', 'No se pudo crear el grado', 'error');
            return { success: false, error };
        }
    },
    async loadGrades(selectId = null) {
        try {
            const snapshot = await AppState.db.collection('grados').orderBy('name').get();
            const grades = [];
            snapshot.forEach(doc => grades.push({ id: doc.id, ...doc.data() }));

            if (selectId) {
                const select = document.getElementById(selectId);
                if (select) {
                    select.innerHTML = '<option value="">Seleccionar Grado</option>';
                    grades.forEach(g => {
                        select.innerHTML += `<option value="${g.id}">${g.name}</option>`;
                    });
                }
            }
            return grades;
        } catch (error) {
            console.error("Error cargando grados:", error);
            return [];
        }
    },
    async displayGradeList(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        const grades = await this.loadGrades();
        container.innerHTML = grades.map(g => `
            <div class="aero-card" style="padding: 15px; margin-bottom: 10px;">
                <h4>${g.name}</h4>
                <small>Creado: ${g.createdAt?.toDate().toLocaleDateString()}</small>
            </div>
        `).join('') || '<p>No hay grados creados.</p>';
    }
};

// ============================================
// SUBJECT MANAGER (Materias Base)
// ============================================
const SubjectManager = {
    async createSubject(name, content) {
        try {
            await AppState.db.collection('materias_base').add({ name, content, createdAt: new Date() });
            await PopupManager.show('Éxito', 'Materia base creada', 'success');
            return { success: true };
        } catch (error) {
            console.error("Error creando materia base:", error);
            PopupManager.show('Error', 'No se pudo crear la materia', 'error');
            return { success: false, error };
        }
    },
    async loadSubjects(selectId = null) {
        try {
            const snapshot = await AppState.db.collection('materias_base').orderBy('name').get();
            const subjects = [];
            snapshot.forEach(doc => subjects.push({ id: doc.id, ...doc.data() }));

            if (selectId) {
                const select = document.getElementById(selectId);
                if (select) {
                    select.innerHTML = '<option value="">Seleccionar Materia Base</option>';
                    subjects.forEach(s => {
                        select.innerHTML += `<option value="${s.id}">${s.name}</option>`;
                    });
                }
            }
            return subjects;
        } catch (error) {
            console.error("Error cargando materias base:", error);
            return [];
        }
    },
    async displaySubjectList(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        const subjects = await this.loadSubjects();
        container.innerHTML = subjects.map(s => `
            <div class="aero-card" style="padding: 15px; margin-bottom: 10px;">
                <h4>${s.name}</h4>
                <p>${s.content || 'Sin descripción'}</p>
            </div>
        `).join('') || '<p>No hay materias base.</p>';
    }
};

// ============================================
// SUBJECT_TC MANAGER (Materias por Grado)
// ============================================
const SubjectTcManager = {
    async assignSubjectTc(gradeId, subjectId, profesorId, classroom = '') {
        try {
            const existing = await AppState.db.collection('materias_grado')
                .where('gradeId', '==', gradeId)
                .where('subjectId', '==', subjectId)
                .get();
            if (!existing.empty) {
                PopupManager.show('Error', 'Esta materia ya está asignada a este grado', 'warning');
                return { success: false };
            }

            const subjectDoc = await AppState.db.collection('materias_base').doc(subjectId).get();
            const subjectName = subjectDoc.exists ? subjectDoc.data().name : 'Desconocida';

            await AppState.db.collection('materias_grado').add({
                gradeId, 
                subjectId, 
                profesorId, 
                classroom,
                name: subjectName,
                createdAt: new Date()
            });
            
            await AppState.db.collection('profesores').doc(profesorId).update({
                materiasAsignadas: firebase.firestore.FieldValue.arrayUnion(gradeId + '_' + subjectId)
            });
            
            await PopupManager.show('Éxito', 'Materia asignada al grado', 'success');
            return { success: true };
        } catch (error) {
            console.error("Error asignando materia a grado:", error);
            PopupManager.show('Error', 'No se pudo asignar la materia', 'error');
            return { success: false, error };
        }
    },
    async loadByGrade(gradeId) {
        try {
            const snapshot = await AppState.db.collection('materias_grado').where('gradeId', '==', gradeId).get();
            const subjects = [];
            snapshot.forEach(doc => subjects.push({ id: doc.id, ...doc.data() }));
            return subjects;
        } catch (error) {
            console.error("Error cargando materias por grado:", error);
            return [];
        }
    },
    async loadByProfesor(profesorId) {
        try {
            const snapshot = await AppState.db.collection('materias_grado').where('profesorId', '==', profesorId).get();
            const subjects = [];
            snapshot.forEach(doc => subjects.push({ id: doc.id, ...doc.data() }));
            return subjects;
        } catch (error) {
            console.error("Error cargando materias por profesor:", error);
            return [];
        }
    },
    async loadForSelectByProfesor(profesorId, selectId) {
        const subjects = await this.loadByProfesor(profesorId);
        const select = document.getElementById(selectId);
        if (!select) return;
        select.innerHTML = '<option value="">Seleccionar Materia</option>';
        subjects.forEach(s => {
            select.innerHTML += `<option value="${s.id}">${s.name} (Aula: ${s.classroom || 'N/A'})</option>`;
        });
    }
};

// ============================================
// PERIOD MANAGER 
// ============================================
const PeriodManager = {
    async createPeriod(periodNumber, year, deadline, limitTime) {
        try {
            await AppState.db.collection('periodos').add({
                periodNumber, year, deadline: new Date(deadline + 'T' + limitTime),
                createdAt: new Date()
            });
            await PopupManager.show('Éxito', 'Período creado', 'success');
            return { success: true };
        } catch (error) {
            console.error("Error creando período:", error);
            PopupManager.show('Error', 'No se pudo crear el período', 'error');
            return { success: false, error };
        }
    },
    async loadPeriods(selectId = null) {
        try {
            const snapshot = await AppState.db.collection('periodos').orderBy('year', 'desc').orderBy('periodNumber').get();
            const periods = [];
            snapshot.forEach(doc => periods.push({ id: doc.id, ...doc.data() }));

            if (selectId) {
                const select = document.getElementById(selectId);
                if (select) {
                    select.innerHTML = '<option value="">Seleccionar Período</option>';
                    periods.forEach(p => {
                        const deadlineDate = p.deadline.toDate();
                        select.innerHTML += `<option value="${p.id}">Período ${p.periodNumber} - ${p.year} (Límite: ${deadlineDate.toLocaleDateString()})</option>`;
                    });
                }
            }
            return periods;
        } catch (error) {
            console.error("Error cargando períodos:", error);
            return [];
        }
    },
    async displayPeriodList(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        const periods = await this.loadPeriods();
        container.innerHTML = periods.map(p => `
            <div class="aero-card" style="padding: 15px; margin-bottom: 10px;">
                <h4>Período ${p.periodNumber} - ${p.year}</h4>
                <p>Fecha Límite: ${p.deadline.toDate().toLocaleString()}</p>
            </div>
        `).join('') || '<p>No hay períodos.</p>';
    }
};

// ============================================
// DIVISION MANAGER 
// ============================================
const DivisionManager = {
    async createDivision(subjectTcId, name, percentage, description, year) {
        try {
            await AppState.db.collection('divisiones').add({
                subjectTcId, name, percentage, description, year,
                createdAt: new Date()
            });
            await PopupManager.show('Éxito', 'División creada', 'success');
            return { success: true };
        } catch (error) {
            console.error("Error creando división:", error);
            PopupManager.show('Error', 'No se pudo crear la división', 'error');
            return { success: false, error };
        }
    },
    async loadBySubjectTc(subjectTcId) {
        try {
            const snapshot = await AppState.db.collection('divisiones').where('subjectTcId', '==', subjectTcId).get();
            const divisions = [];
            snapshot.forEach(doc => divisions.push({ id: doc.id, ...doc.data() }));
            return divisions;
        } catch (error) {
            console.error("Error cargando divisiones:", error);
            return [];
        }
    }
};

// ============================================
// SCORE MANAGER (Evaluaciones)
// ============================================
const ScoreManager = {
    async createScore(divisionId, name, description, periodId) {
        try {
            await AppState.db.collection('evaluaciones').add({
                divisionId, name, description, periodId,
                createdAt: new Date()
            });
            await PopupManager.show('Éxito', 'Evaluación creada', 'success');
            return { success: true };
        } catch (error) {
            console.error("Error creando evaluación:", error);
            PopupManager.show('Error', 'No se pudo crear la evaluación', 'error');
            return { success: false, error };
        }
    },
    async loadByDivision(divisionId) {
        try {
            const snapshot = await AppState.db.collection('evaluaciones').where('divisionId', '==', divisionId).get();
            const scores = [];
            snapshot.forEach(doc => scores.push({ id: doc.id, ...doc.data() }));
            return scores;
        } catch (error) {
            console.error("Error cargando evaluaciones:", error);
            return [];
        }
    },
    async loadBySubjectTcAndPeriod(subjectTcId, periodId) {
        try {
            const divisions = await DivisionManager.loadBySubjectTc(subjectTcId);
            const divisionIds = divisions.map(d => d.id);
            if (divisionIds.length === 0) return [];

            const snapshot = await AppState.db.collection('evaluaciones')
                .where('divisionId', 'in', divisionIds)
                .where('periodId', '==', periodId)
                .get();
            const scores = [];
            snapshot.forEach(doc => scores.push({ id: doc.id, ...doc.data() }));
            return scores;
        } catch (error) {
            console.error("Error cargando evaluaciones:", error);
            return [];
        }
    }
};

// ============================================
// STUDENT SCORE MANAGER 
// ============================================
const StudentScoreManager = {
    async saveOrUpdateScore(studentId, scoreId, value, subjectReportId = null) {
        try {
            const existing = await AppState.db.collection('calificaciones_estudiantes')
                .where('studentId', '==', studentId)
                .where('scoreId', '==', scoreId)
                .get();

            const data = { score: parseFloat(value), updatedAt: new Date() };
            if (subjectReportId) data.subjectReportId = subjectReportId;

            if (existing.empty) {
                await AppState.db.collection('calificaciones_estudiantes').add({
                    studentId, scoreId, ...data, createdAt: new Date()
                });
            } else {
                await existing.docs[0].ref.update(data);
            }
            return { success: true };
        } catch (error) {
            console.error("Error guardando calificación:", error);
            return { success: false, error };
        }
    },
    async loadForScore(scoreId) {
        try {
            const snapshot = await AppState.db.collection('calificaciones_estudiantes').where('scoreId', '==', scoreId).get();
            const scores = {};
            snapshot.forEach(doc => scores[doc.data().studentId] = doc.data().score);
            return scores;
        } catch (error) {
            console.error("Error cargando calificaciones:", error);
            return {};
        }
    }
};

// ============================================
// ATTENDANCE MANAGER 
// ============================================
const AttendanceManager = {
    async saveAttendance(subjectTcId, date, attendanceData) {
        try {
            const batch = AppState.db.batch();
            for (const [studentId, status] of Object.entries(attendanceData)) {
                const docRef = AppState.db.collection('asistencia').doc();
                batch.set(docRef, { subjectTcId, date: new Date(date), studentId, status, createdAt: new Date() });
            }
            await batch.commit();
            await PopupManager.show('Éxito', 'Asistencia guardada', 'success');
            return { success: true };
        } catch (error) {
            console.error("Error guardando asistencia:", error);
            PopupManager.show('Error', 'No se pudo guardar la asistencia', 'error');
            return { success: false, error };
        }
    },
    async loadForSubjectAndDate(subjectTcId, date) {
        try {
            const start = new Date(date + 'T00:00:00');
            const end = new Date(date + 'T23:59:59');
            const snapshot = await AppState.db.collection('asistencia')
                .where('subjectTcId', '==', subjectTcId)
                .where('date', '>=', start)
                .where('date', '<=', end)
                .get();
            const attendance = {};
            snapshot.forEach(doc => attendance[doc.data().studentId] = doc.data().status);
            return attendance;
        } catch (error) {
            console.error("Error cargando asistencia:", error);
            return {};
        }
    }
};

// ============================================
// SCHEDULE MANAGER 
// ============================================
const ScheduleManager = {
    async createSchedule(subjectTcId, day, startTime, endTime) {
        try {
            await AppState.db.collection('horarios').add({
                subjectTcId, day, startTime, endTime, createdAt: new Date()
            });
            await PopupManager.show('Éxito', 'Horario guardado', 'success');
            return { success: true };
        } catch (error) {
            console.error("Error guardando horario:", error);
            PopupManager.show('Error', 'No se pudo guardar el horario', 'error');
            return { success: false, error };
        }
    },
    async loadByGrade(gradeId) {
        try {
            const subjectTcs = await SubjectTcManager.loadByGrade(gradeId);
            const subjectTcIds = subjectTcs.map(stc => stc.id);
            if (subjectTcIds.length === 0) return [];

            const snapshot = await AppState.db.collection('horarios').where('subjectTcId', 'in', subjectTcIds).get();
            const schedules = [];
            snapshot.forEach(doc => schedules.push({ id: doc.id, ...doc.data() }));
            return schedules;
        } catch (error) {
            console.error("Error cargando horarios por grado:", error);
            return [];
        }
    }
};

// ============================================
// OBSERVATION MANAGER 
// ============================================
const ObservationManager = {
    async createObservation(studentId, tipo, descripcion) {
        try {
            await AppState.db.collection('observaciones').add({
                studentId, tipo, descripcion,
                fecha: new Date(),
                registradoPor: AppState.currentUser?.uid
            });
            await PopupManager.show('Éxito', 'Observación registrada', 'success');
            return { success: true };
        } catch (error) {
            console.error("Error creando observación:", error);
            PopupManager.show('Error', 'No se pudo registrar la observación', 'error');
            return { success: false, error };
        }
    },
    async loadByStudent(studentId, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        try {
            const snapshot = await AppState.db.collection('observaciones')
                .where('studentId', '==', studentId)
                .orderBy('fecha', 'desc')
                .get();
            container.innerHTML = snapshot.docs.map(doc => {
                const obs = doc.data();
                return `
                    <div class="aero-card" style="padding: 15px; margin-bottom: 10px; border-left: 5px solid ${obs.tipo === 'Positiva' ? 'green' : 'red'};">
                        <p><strong>${obs.tipo}</strong> - ${obs.fecha.toDate().toLocaleString()}</p>
                        <p>${obs.descripcion}</p>
                    </div>
                `;
            }).join('') || '<p>No hay observaciones para este estudiante.</p>';
        } catch (error) {
            console.error("Error cargando observaciones:", error);
        }
    }
};

// ============================================
// REPORT CARD MANAGER 
// ============================================
const ReportCardManager = {
    async generateForGradeAndPeriod(gradeId, periodId) {
        PopupManager.show('Info', 'Funcionalidad de generación de boletines en desarrollo.', 'info');
    }
};

// ============================================
// FUNCIONES PARA ASIGNAR MATERIAS A GRADOS
// ============================================

async function loadProfesoresForSelect(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;
    
    try {
        const snapshot = await AppState.db.collection('profesores').get();
        select.innerHTML = '<option value="">Seleccionar Profesor</option>';
        if (snapshot.empty) {
            select.innerHTML += '<option value="" disabled>No hay profesores creados</option>';
        } else {
            snapshot.forEach(doc => {
                const prof = doc.data();
                select.innerHTML += `<option value="${doc.id}">${prof.nombre} - CI: ${prof.ci}</option>`;
            });
        }
    } catch (error) {
        console.error("Error cargando profesores:", error);
        select.innerHTML = '<option value="">Error al cargar profesores</option>';
    }
}

async function loadSubjectsForGrade(gradeId) {
    const select = document.getElementById('horario-subject-tc');
    if (!select) return;
    
    if (!gradeId) {
        select.innerHTML = '<option value="">Primero selecciona un grado</option>';
        select.disabled = true;
        return;
    }
    
    select.disabled = false;
    select.innerHTML = '<option value="">Cargando materias...</option>';
    
    try {
        const subjects = await SubjectTcManager.loadByGrade(gradeId);
        select.innerHTML = '<option value="">Seleccionar Materia</option>';
        if (subjects.length === 0) {
            select.innerHTML += '<option value="" disabled>No hay materias asignadas a este grado</option>';
        } else {
            subjects.forEach(s => {
                select.innerHTML += `<option value="${s.id}">${s.name} (Aula: ${s.classroom || 'N/A'})</option>`;
            });
        }
    } catch (error) {
        console.error("Error cargando materias:", error);
        select.innerHTML = '<option value="">Error al cargar materias</option>';
    }
}

function setupAssignSubjectModal() {
    const openBtn = document.getElementById('open-assign-subject-modal');
    const modal = document.getElementById('assign-subject-modal');
    const closeBtn = modal?.querySelector('.close');
    
    if (openBtn) {
        openBtn.addEventListener('click', async () => {
            await GradeManager.loadGrades('assign-grade');
            await SubjectManager.loadSubjects('assign-subject');
            await loadProfesoresForSelect('assign-profesor');
            modal.style.display = 'flex';
        });
    }
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }
    
    const form = document.getElementById('assign-subject-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const gradeId = document.getElementById('assign-grade').value;
            const subjectId = document.getElementById('assign-subject').value;
            const profesorId = document.getElementById('assign-profesor').value;
            const classroom = document.getElementById('assign-classroom').value;
            
            if (!gradeId || !subjectId || !profesorId) {
                PopupManager.show('Error', 'Debes seleccionar grado, materia y profesor', 'warning');
                return;
            }
            
            const result = await SubjectTcManager.assignSubjectTc(gradeId, subjectId, profesorId, classroom);
            
            if (result.success) {
                modal.style.display = 'none';
                form.reset();
                const horarioGrado = document.getElementById('horario-grado').value;
                if (horarioGrado) {
                    await loadSubjectsForGrade(horarioGrado);
                }
            }
        });
    }
    
    const horarioGrado = document.getElementById('horario-grado');
    if (horarioGrado) {
        horarioGrado.addEventListener('change', (e) => {
            loadSubjectsForGrade(e.target.value);
        });
    }
}

// ============================================
// NAVIGATION MANAGER 
// ============================================
const NavigationManager = {
    init() {
        this.setupMenuListeners();
        this.setupNotificationsListeners();
    },
    setupMenuListeners() {
        const menuToggle = document.getElementById('menu-toggle');
        const sidebar = document.getElementById('sidebar');
        const sidebarOverlay = document.getElementById('sidebar-overlay');
        const sidebarClose = document.getElementById('sidebar-close');
        if (menuToggle) menuToggle.addEventListener('click', () => this.openSidebar());
        if (sidebarOverlay) sidebarOverlay.addEventListener('click', () => this.closeSidebar());
        if (sidebarClose) sidebarClose.addEventListener('click', () => this.closeSidebar());

        document.querySelectorAll('.menu-item[data-section]').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.showSection(section);
                this.closeSidebar();
            });
        });
    },
    setupNotificationsListeners() { /* ... */ },
    openSidebar() { document.getElementById('sidebar').style.left = '0'; document.getElementById('sidebar-overlay').style.display = 'block'; },
    closeSidebar() { document.getElementById('sidebar').style.left = '-100%'; document.getElementById('sidebar-overlay').style.display = 'none'; },
    showSection(sectionId) {
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        const targetSection = document.getElementById(`${sectionId}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
            this.loadSectionContent(sectionId);
        } else { console.warn(`Sección ${sectionId} no encontrada`); }
    },
    loadSectionContent(sectionId) {
        switch (sectionId) {
            case 'admin-usuarios': AdminUIManager.loadAllUsers(); AdminUIManager.loadStats(); break;
            case 'admin-grados': GradeManager.displayGradeList('grados-lista-container'); break;
            case 'admin-materias-base': SubjectManager.displaySubjectList('materias-base-lista-container'); break;
            case 'admin-periodos': PeriodManager.displayPeriodList('periodos-lista-container'); this.loadPeriodSelects(); break;
            case 'admin-horarios': this.loadHorariosData(); break;
            case 'admin-observador': this.loadObservadorData(); break;
            case 'profesor-mis-cursos': ProfesorUIManager.loadMisCursos(); break;
            case 'profesor-mis-materias': ProfesorUIManager.loadMisMaterias(); break;
            case 'profesor-gestionar-evaluaciones': ProfesorUIManager.loadEvaluacionesData(); break;
            case 'profesor-registrar-notas': ProfesorUIManager.loadRegistrarNotasData(); break;
            case 'profesor-asistencia': ProfesorUIManager.loadAsistenciaData(); break;
            case 'profesor-consolidados': ProfesorUIManager.loadConsolidadosData(); break;
            case 'profesor-boletines': ProfesorUIManager.loadBoletinesData(); break;
            case 'estudiante-mis-cursos': EstudianteUIManager.loadMisCursos(); break;
            case 'estudiante-mis-materias': EstudianteUIManager.loadMisMaterias(); break;
            case 'estudiante-calificaciones': EstudianteUIManager.loadCalificacionesData(); break;
            case 'estudiante-horario': EstudianteUIManager.loadMiHorario(); break;
            case 'estudiante-asistencia': EstudianteUIManager.loadMiAsistencia(); break;
            case 'estudiante-boletin': EstudianteUIManager.loadMiBoletin(); break;
            default: console.log(`No hay carga definida para ${sectionId}`);
        }
    },
    showMenuForRole() {
        const menus = { admin: 'admin-menu', profesor: 'profesor-menu', usuario: 'usuario-menu' };
        const panels = { admin: 'admin-panel', profesor: 'profesor-panel', usuario: 'usuario-panel' };

        const topNavbar = document.getElementById('top-navbar');
        if (topNavbar) topNavbar.style.display = 'block';
        
        const mainContent = document.querySelector('.main-content');
        if (mainContent) mainContent.classList.add('with-navbar');
        
        Object.values(menus).forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
        
        Object.values(panels).forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });

        const role = AppState.userRole;
        if (role && menus[role]) {
            const menuEl = document.getElementById(menus[role]);
            if (menuEl) menuEl.style.display = 'block';
            
            const panelEl = document.getElementById(panels[role]);
            if (panelEl) panelEl.style.display = 'block';
            
            if (role === 'admin') this.showSection('admin-usuarios');
            else if (role === 'profesor') this.showSection('profesor-mis-cursos');
            else if (role === 'usuario') this.showSection('estudiante-mis-cursos');
        }
    },
    hideNavigation() {
        const topNavbar = document.getElementById('top-navbar');
        if (topNavbar) topNavbar.style.display = 'none';
        
        const mainContent = document.querySelector('.main-content');
        if (mainContent) mainContent.classList.remove('with-navbar');
        
        this.closeSidebar();
    },
    loadPeriodSelects() { 
        PeriodManager.loadPeriods('select-periodo-boletin'); 
        PeriodManager.loadPeriods('select-periodo-boletin-est'); 
    },
    loadHorariosData() {
        GradeManager.loadGrades('horario-grado');
    },
    loadObservadorData() { }
};

// ============================================
// ADMIN UI MANAGER 
// ============================================
const AdminUIManager = {
    async loadAllUsers() {
        const container = document.getElementById('admin-usuarios-container');
        if (!container) return;
        container.innerHTML = '<div class="loading-placeholder">Cargando...</div>';
        try {
            const admins = await this.getUsersFromCollection('admins', 'admin');
            const profesores = await this.getUsersFromCollection('profesores', 'profesor');
            const estudiantes = await this.getUsersFromCollection('estudiantes', 'estudiante');
            const allUsers = [...admins, ...profesores, ...estudiantes];
            
            container.innerHTML = allUsers.map(user => this.createUserCard(user)).join('');
            this.attachUserEventListeners();
        } catch (error) {
            container.innerHTML = '<p>Error al cargar usuarios</p>';
        }
    },
    async getUsersFromCollection(collection, role) {
        const snapshot = await AppState.db.collection(collection).get();
        return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id, rol: role }));
    },
    createUserCard(user) {
        const fechaReg = user.fechaRegistro ? user.fechaRegistro.toDate().toLocaleDateString() : 'N/A';
        const roleIcons = { admin: 'fa-crown', profesor: 'fa-chalkboard-teacher', estudiante: 'fa-user-graduate' };
        return `
            <div class="usuario-card aero-card" data-id="${user.id}" data-rol="${user.rol}">
                <div class="usuario-header">
                    <div class="usuario-avatar"><i class="fas ${roleIcons[user.rol] || 'fa-user'}"></i></div>
                    <div class="usuario-info">
                        <h4>${user.nombre}</h4>
                        <p><i class="fas fa-id-card"></i> CI: ${user.ci}</p>
                        <p><i class="fas fa-envelope"></i> ${user.email}</p>
                        <p><i class="fas fa-tag"></i> Rol: <span class="rol-badge rol-${user.rol}">${user.rol}</span></p>
                        <p><i class="fas fa-calendar"></i> ${fechaReg}</p>
                        <p><i class="fas fa-circle ${user.activo ? 'text-success' : 'text-danger'}"></i> ${user.activo ? 'Activo' : 'Inactivo'}</p>
                    </div>
                </div>
                <div class="usuario-actions">
                    <button class="edit-user-btn aero-button secondary" data-id="${user.id}" data-rol="${user.rol}"><i class="fas fa-edit"></i> Editar</button>
                    ${user.activo ? 
                        `<button class="deactivate-user-btn aero-button danger" data-id="${user.id}" data-rol="${user.rol}"><i class="fas fa-ban"></i> Desactivar</button>` :
                        `<button class="activate-user-btn aero-button success" data-id="${user.id}" data-rol="${user.rol}"><i class="fas fa-check"></i> Activar</button>`
                    }
                    <button class="reset-password-btn aero-button secondary" data-email="${user.email}"><i class="fas fa-key"></i> Reset Pass</button>
                </div>
            </div>
        `;
    },
    attachUserEventListeners() {
        document.querySelectorAll('.edit-user-btn').forEach(btn => btn.addEventListener('click', (e) => this.openEditUserModal(e.target.closest('button').dataset.id, e.target.closest('button').dataset.rol)));
        document.querySelectorAll('.deactivate-user-btn').forEach(btn => btn.addEventListener('click', (e) => this.toggleUserStatus(e.target.closest('button').dataset.id, e.target.closest('button').dataset.rol, false)));
        document.querySelectorAll('.activate-user-btn').forEach(btn => btn.addEventListener('click', (e) => this.toggleUserStatus(e.target.closest('button').dataset.id, e.target.closest('button').dataset.rol, true)));
        document.querySelectorAll('.reset-password-btn').forEach(btn => btn.addEventListener('click', (e) => this.resetPassword(e.target.closest('button').dataset.email)));
    },
    async toggleUserStatus(userId, rol, activate) {
        const confirmed = await PopupManager.showConfirmation('Confirmar', `${activate ? 'Activar' : 'Desactivar'} usuario?`);
        if (confirmed) {
            const result = activate ? await AuthManager.activateUser(userId, rol) : await AuthManager.deactivateUser(userId, rol);
            if (result.success) {
                await PopupManager.show('Éxito', `Usuario ${activate ? 'activado' : 'desactivado'}`, 'success');
                await this.loadAllUsers();
            }
        }
    },
    async resetPassword(email) {
        try {
            await AppState.auth.sendPasswordResetEmail(email);
            PopupManager.show('Email enviado', 'Revisa tu bandeja de entrada', 'info');
        } catch (error) { PopupManager.show('Error', 'No se pudo enviar el email', 'error'); }
    },
    async openEditUserModal(userId, rol) {
        const collection = rol + 's';
        const doc = await AppState.db.collection(collection).doc(userId).get();
        if (!doc.exists) return;
        const user = doc.data();
        
        document.getElementById('edit-user-id').value = userId;
        document.getElementById('user-nombre').value = user.nombre || '';
        document.getElementById('user-ci').value = user.ci || '';
        document.getElementById('user-email').value = user.email || '';
        document.getElementById('user-phone').value = user.phone || '';
        document.getElementById('user-address').value = user.address || '';
        document.getElementById('user-birthday').value = user.birthday || '';
        document.getElementById('user-rol').value = rol;
        
        document.getElementById('profesor-fields').style.display = rol === 'profesor' ? 'block' : 'none';
        document.getElementById('estudiante-fields').style.display = rol === 'estudiante' ? 'block' : 'none';
        
        if (rol === 'profesor') document.getElementById('user-degree').value = user.degree || '';
        if (rol === 'estudiante') { 
            await GradeManager.loadGrades('user-grade');
            const gradeSelect = document.getElementById('user-grade');
            if (gradeSelect && user.grade) {
                gradeSelect.value = user.grade;
            }
        }

        document.getElementById('admin-create-modal').style.display = 'flex';
    },
    async loadStats() {
        const counts = { admins: 0, profesores: 0, estudiantes: 0 };
        const adminsSnap = await AppState.db.collection('admins').get(); counts.admins = adminsSnap.size;
        const profesSnap = await AppState.db.collection('profesores').get(); counts.profesores = profesSnap.size;
        const estudSnap = await AppState.db.collection('estudiantes').get(); counts.estudiantes = estudSnap.size;

        document.getElementById('admin-total-admins').textContent = counts.admins;
        document.getElementById('admin-total-profesores').textContent = counts.profesores;
        document.getElementById('admin-total-estudiantes').textContent = counts.estudiantes;
    }
};

// ============================================
// PROFESOR UI MANAGER
// ============================================
const ProfesorUIManager = {
    async loadMisCursos() {
        const profesorId = AppState.currentUser?.uid;
        if (!profesorId) return;
        
        const materias = await SubjectTcManager.loadByProfesor(profesorId);
        const gradeIds = [...new Set(materias.map(m => m.gradeId))];
        const container = document.getElementById('profesor-cursos-container');
        container.innerHTML = '<div class="loading-placeholder">Cargando...</div>';
        let html = '';
        for (const gradeId of gradeIds) {
            const gradeDoc = await AppState.db.collection('grados').doc(gradeId).get();
            if (gradeDoc.exists) {
                html += `<div class="aero-card curso-card"><h3>${gradeDoc.data().name}</h3></div>`;
            }
        }
        container.innerHTML = html || '<p>No tienes cursos asignados.</p>';
    },
    async loadMisMaterias() {
        const profesorId = AppState.currentUser?.uid;
        if (!profesorId) return;
        
        const materias = await SubjectTcManager.loadByProfesor(profesorId);
        const container = document.getElementById('profesor-materias-container');
        let html = '';
        for (const m of materias) {
            const gradeDoc = await AppState.db.collection('grados').doc(m.gradeId).get();
            const gradeName = gradeDoc.exists ? gradeDoc.data().name : 'N/A';
            html += `<div class="aero-card"><h4>${m.name}</h4><p>Grado: ${gradeName} | Aula: ${m.classroom || 'N/A'}</p></div>`;
        }
        container.innerHTML = html || '<p>No tienes materias asignadas.</p>';
    },
    async loadEvaluacionesData() {
        const profesorId = AppState.currentUser?.uid;
        if (!profesorId) return;
        
        await SubjectTcManager.loadForSelectByProfesor(profesorId, 'select-materia-evaluaciones');
        document.getElementById('select-materia-evaluaciones').addEventListener('change', (e) => {
            if (e.target.value) {
                this.loadDivisionesAndEvaluaciones(e.target.value);
            } else {
                document.getElementById('divisiones-card').style.display = 'none';
                document.getElementById('evaluaciones-card').style.display = 'none';
            }
        });
    },
    async loadDivisionesAndEvaluaciones(subjectTcId) {
        document.getElementById('divisiones-card').style.display = 'block';
        document.getElementById('evaluaciones-card').style.display = 'block';
        
        document.getElementById('crear-division-form').dataset.subjectTcId = subjectTcId;
        document.getElementById('crear-evaluacion-form').dataset.subjectTcId = subjectTcId;

        const divisions = await DivisionManager.loadBySubjectTc(subjectTcId);
        const divContainer = document.getElementById('divisiones-lista-container');
        divContainer.innerHTML = divisions.map(d => `
            <div class="aero-card" style="padding: 10px; margin: 5px 0;">
                <strong>${d.name}</strong> (${d.percentage}%) - ${d.description || ''}
            </div>
        `).join('') || '<p>No hay divisiones creadas.</p>';

        const divSelect = document.getElementById('evaluacion-division');
        divSelect.innerHTML = divisions.map(d => `<option value="${d.id}">${d.name} (${d.percentage}%)</option>`).join('') || '<option value="">Primero crea una división</option>';

        await PeriodManager.loadPeriods('evaluacion-periodo');
    },
    async loadRegistrarNotasData() { /* ... */ },
    async loadAsistenciaData() {
        const profesorId = AppState.currentUser?.uid;
        if (!profesorId) return;
        
        await SubjectTcManager.loadForSelectByProfesor(profesorId, 'select-materia-asistencia');
    },
    async loadConsolidadosData() { /* ... */ },
    async loadBoletinesData() { 
        await GradeManager.loadGrades('select-grado-boletin');
        await PeriodManager.loadPeriods('select-periodo-boletin');
    }
};

// ============================================
// ESTUDIANTE UI MANAGER
// ============================================
const EstudianteUIManager = {
    async loadMisCursos() {
        const studentId = AppState.currentUser?.uid;
        if (!studentId) return;
        
        const studentDoc = await AppState.db.collection('estudiantes').doc(studentId).get();
        if (!studentDoc.exists) return;
        const gradeId = studentDoc.data().grade;
        const gradeDoc = await AppState.db.collection('grados').doc(gradeId).get();
        const container = document.getElementById('estudiante-cursos-container');
        container.innerHTML = gradeDoc.exists ? `<div class="aero-card"><h3>${gradeDoc.data().name}</h3></div>` : '<p>No estás asignado a un grado.</p>';
    },
    async loadMisMaterias() {
        const studentId = AppState.currentUser?.uid;
        if (!studentId) return;
        
        const studentDoc = await AppState.db.collection('estudiantes').doc(studentId).get();
        const gradeId = studentDoc.data().grade;
        const materias = await SubjectTcManager.loadByGrade(gradeId);
        const container = document.getElementById('estudiante-materias-container');
        container.innerHTML = materias.map(m => `<div class="aero-card"><h4>${m.name}</h4><p>Profesor: ...</p></div>`).join('') || '<p>No hay materias para tu grado.</p>';
    },
    async loadMiHorario() {
        const studentId = AppState.currentUser?.uid;
        if (!studentId) return;
        
        const studentDoc = await AppState.db.collection('estudiantes').doc(studentId).get();
        const gradeId = studentDoc.data().grade;
        const horarios = await ScheduleManager.loadByGrade(gradeId);
        const container = document.getElementById('estudiante-horario-container');
        let html = '<table class="notas-table"><thead><tr><th>Día</th><th>Materia</th><th>Hora</th></tr></thead><tbody>';
        horarios.forEach(h => {
            html += `<tr><td>${h.day}</td><td>...</td><td>${h.startTime} - ${h.endTime}</td></tr>`;
        });
        html += '</tbody></table>';
        container.innerHTML = html;
    },
    async loadMiAsistencia() { /* ... */ },
    async loadMiBoletin() { /* ... */ },
    async loadCalificacionesData() { /* ... */ }
};

// ============================================
// CLASE PRINCIPAL EDU TRACK APP
// ============================================
class EduTrackApp {
    constructor() {
        this.elements = {};
        this.initializeElements();
        this.setupEventListeners();
        this.init();
    }

    initializeElements() {
        this.elements.authContainer = document.getElementById('auth-container');
        this.elements.adminPanel = document.getElementById('admin-panel');
        this.elements.profesorPanel = document.getElementById('profesor-panel');
        this.elements.usuarioPanel = document.getElementById('usuario-panel');
        this.elements.loginBtn = document.getElementById('login-btn');
        this.elements.loginCiInput = document.getElementById('login-ci');
        this.elements.loginPasswordInput = document.getElementById('login-password');
        this.elements.logoutSidebarAdmin = document.getElementById('logout-sidebar-admin');
        this.elements.logoutSidebarProfesor = document.getElementById('logout-sidebar-profesor');
        this.elements.logoutSidebarUsuario = document.getElementById('logout-sidebar-usuario');
        this.elements.sidebarUserName = document.getElementById('sidebar-user-name');
        this.elements.sidebarUserEmail = document.getElementById('sidebar-user-email');
        this.elements.sidebarUserCi = document.getElementById('sidebar-user-ci');
        this.elements.sidebarUserRoleBadge = document.getElementById('sidebar-user-role-badge');

        this.elements.adminCreateUserBtn = document.getElementById('admin-create-user-btn');
        this.elements.adminUserForm = document.getElementById('admin-user-form');
        this.elements.adminCreateModal = document.getElementById('admin-create-modal');
        this.elements.closeModal = document.querySelectorAll('.close');

        this.elements.crearGradoForm = document.getElementById('crear-grado-form');
        this.elements.crearMateriaBaseForm = document.getElementById('crear-materia-base-form');
        this.elements.crearPeriodoForm = document.getElementById('crear-periodo-form');
        this.elements.crearHorarioForm = document.getElementById('crear-horario-form');
        this.elements.crearObservacionForm = document.getElementById('crear-observacion-form');
        
        this.elements.crearDivisionForm = document.getElementById('crear-division-form');
        this.elements.crearEvaluacionForm = document.getElementById('crear-evaluacion-form');
        this.elements.guardarNotasBtn = document.getElementById('guardar-notas-btn');
        this.elements.guardarAsistenciaBtn = document.getElementById('guardar-asistencia-btn');
        this.elements.crearAvisoForm = document.getElementById('crear-aviso-form');
        this.elements.verConsolidadoBtn = document.getElementById('ver-consolidado-btn');
        this.elements.generarBoletinBtn = document.getElementById('generar-boletin-btn');
    }

    setupEventListeners() {
        if (this.elements.loginBtn) this.elements.loginBtn.addEventListener('click', () => this.handleLogin());

        [this.elements.logoutSidebarAdmin, this.elements.logoutSidebarProfesor, this.elements.logoutSidebarUsuario].forEach(btn => {
            if (btn) btn.addEventListener('click', (e) => { e.preventDefault(); this.handleLogout(); });
        });

        if (this.elements.adminCreateUserBtn) {
            this.elements.adminCreateUserBtn.addEventListener('click', () => {
                document.getElementById('admin-user-form').reset();
                document.getElementById('edit-user-id').value = '';
                document.getElementById('profesor-fields').style.display = 'none';
                document.getElementById('estudiante-fields').style.display = 'none';
                this.elements.adminCreateModal.style.display = 'flex';
            });
        }
        if (this.elements.adminUserForm) this.elements.adminUserForm.addEventListener('submit', (e) => this.handleCreateOrUpdateUser(e));

        if (this.elements.crearGradoForm) this.elements.crearGradoForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('grado-nombre').value;
            await GradeManager.createGrade(name);
            this.elements.crearGradoForm.reset();
            NavigationManager.loadSectionContent('admin-grados');
        });

        if (this.elements.crearMateriaBaseForm) this.elements.crearMateriaBaseForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('materia-base-nombre').value;
            const content = document.getElementById('materia-base-contenido').value;
            await SubjectManager.createSubject(name, content);
            this.elements.crearMateriaBaseForm.reset();
            NavigationManager.loadSectionContent('admin-materias-base');
        });

        if (this.elements.crearPeriodoForm) this.elements.crearPeriodoForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const periodNumber = document.getElementById('periodo-numero').value;
            const year = document.getElementById('periodo-year').value;
            const deadline = document.getElementById('periodo-deadline').value;
            const limitTime = document.getElementById('periodo-limit-time').value;
            await PeriodManager.createPeriod(periodNumber, year, deadline, limitTime);
            this.elements.crearPeriodoForm.reset();
            NavigationManager.loadSectionContent('admin-periodos');
        });

        if (this.elements.crearHorarioForm) this.elements.crearHorarioForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const subjectTcId = document.getElementById('horario-subject-tc').value;
            const day = document.getElementById('horario-dia').value;
            const startTime = document.getElementById('horario-start').value;
            const endTime = document.getElementById('horario-end').value;
            await ScheduleManager.createSchedule(subjectTcId, day, startTime, endTime);
            this.elements.crearHorarioForm.reset();
        });

        if (this.elements.crearObservacionForm) this.elements.crearObservacionForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const studentId = document.getElementById('observacion-estudiante').value;
            const tipo = document.getElementById('observacion-tipo').value;
            const descripcion = document.getElementById('observacion-descripcion').value;
            await ObservationManager.createObservation(studentId, tipo, descripcion);
            this.elements.crearObservacionForm.reset();
        });

        if (this.elements.crearDivisionForm) this.elements.crearDivisionForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const subjectTcId = e.target.dataset.subjectTcId;
            const name = document.getElementById('division-nombre').value;
            const percentage = parseInt(document.getElementById('division-porcentaje').value);
            const description = document.getElementById('division-descripcion').value;
            const year = new Date().getFullYear();
            await DivisionManager.createDivision(subjectTcId, name, percentage, description, year);
            this.elements.crearDivisionForm.reset();
            ProfesorUIManager.loadDivisionesAndEvaluaciones(subjectTcId);
        });

        if (this.elements.crearEvaluacionForm) this.elements.crearEvaluacionForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const divisionId = document.getElementById('evaluacion-division').value;
            const name = document.getElementById('evaluacion-nombre').value;
            const description = document.getElementById('evaluacion-descripcion').value;
            const periodId = document.getElementById('evaluacion-periodo').value;
            await ScoreManager.createScore(divisionId, name, description, periodId);
            this.elements.crearEvaluacionForm.reset();
        });

        this.elements.closeModal.forEach(btn => {
            btn.addEventListener('click', () => document.querySelectorAll('.modal').forEach(m => m.style.display = 'none'));
        });

        NavigationManager.init();
    }

    async init() {
        console.log("Iniciando EduTrack con estructura ColCief...");
        const firebaseReady = await initializeFirebase();
        if (!firebaseReady) return;

        AppState.auth.onAuthStateChanged(async (user) => {
            console.log("Estado autenticación:", user ? user.email : "No usuario");
            if (user) await this.handleUserAuth(user);
            else this.showAuthPanel();
        });
    }

    async handleUserAuth(user) {
        const userData = await AuthManager.findUserByEmail(user.email);
        if (!userData) {
            await AppState.auth.signOut();
            this.showAuthPanel();
            return;
        }
        AppState.userData = userData;
        AppState.currentUser = user;
        AppState.userRole = userData.rol;
        this.showUserPanel(userData);
    }

    showUserPanel(userData) {
        this.elements.authContainer.style.display = 'none';
        this.elements.sidebarUserName.textContent = userData.nombre;
        this.elements.sidebarUserEmail.textContent = userData.email;
        this.elements.sidebarUserCi.textContent = `CI: ${userData.ci}`;
        this.elements.sidebarUserRoleBadge.textContent = userData.rol;
        this.elements.sidebarUserRoleBadge.className = `rol-badge rol-${userData.rol}`;

        NavigationManager.showMenuForRole();
    }

    showAuthPanel() {
        AppState.currentUser = null; 
        AppState.userData = null; 
        AppState.userRole = null;
        this.elements.authContainer.style.display = 'block';
        this.elements.adminPanel.style.display = 'none';
        this.elements.profesorPanel.style.display = 'none';
        this.elements.usuarioPanel.style.display = 'none';
        NavigationManager.hideNavigation();
    }

    async handleLogin() {
        const ci = this.elements.loginCiInput.value.trim();
        const password = this.elements.loginPasswordInput.value;
        if (!ci || !password) return PopupManager.show('Campos vacíos', 'Ingresa tu cédula y contraseña', 'warning');

        const result = await AuthManager.login(ci, password);
        if (result.success) {
            await PopupManager.show('Bienvenido', `Has iniciado sesión como ${result.userData.rol}`, 'success');
        } else {
            let msg = 'Error al iniciar sesión';
            if (result.error.code === 'auth/user-not-found') msg = 'Usuario no encontrado';
            else if (result.error.code === 'auth/wrong-password') msg = 'Contraseña incorrecta';
            else if (result.error.code === 'auth/user-disabled') msg = 'Usuario desactivado';
            await PopupManager.show('Error', msg, 'error');
        }
    }

    async handleLogout() {
        const confirmed = await PopupManager.showConfirmation('Cerrar Sesión', '¿Estás seguro?', 'Cerrar Sesión', 'Cancelar');
        if (confirmed) {
            await AuthManager.logout();
            await PopupManager.show('Sesión cerrada', 'Has cerrado sesión correctamente', 'success');
        }
    }

    async handleCreateOrUpdateUser(e) {
        e.preventDefault();
        const userId = document.getElementById('edit-user-id').value;
        const userData = {
            nombre: document.getElementById('user-nombre').value,
            ci: document.getElementById('user-ci').value,
            email: document.getElementById('user-email').value,
            phone: document.getElementById('user-phone').value,
            address: document.getElementById('user-address').value,
            birthday: document.getElementById('user-birthday').value,
            rol: document.getElementById('user-rol').value,
            password: document.getElementById('user-password').value || undefined,
            degree: document.getElementById('user-degree')?.value,
            grade: document.getElementById('user-grade')?.value
        };

        let result;
        if (userId) {
            result = await AuthManager.updateUser(userId, userData, userData.rol);
        } else {
            result = await AuthManager.createUserByAdmin(userData);
        }

        if (result.success) {
            this.elements.adminCreateModal.style.display = 'none';
            await AdminUIManager.loadAllUsers();
            await PopupManager.show('Éxito', 'Usuario guardado correctamente', 'success');
        } else {
            await PopupManager.show('Error', result.error || 'No se pudo guardar el usuario', 'error');
        }
    }
}

// ============================================
// CORRECCIÓN DEFINITIVA DEL MENÚ
// ============================================
(function fixMenu() {
    console.log("🔧 Aplicando corrección del menú...");
    
    // Función para forzar la apertura del menú
    window.abrirMenu = function() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebar-overlay');
        if (sidebar) sidebar.style.left = '0';
        if (overlay) overlay.style.display = 'block';
        console.log("✅ Menú abierto");
    };
    
    // Función para cerrar el menú
    window.cerrarMenu = function() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebar-overlay');
        if (sidebar) sidebar.style.left = '-100%';
        if (overlay) overlay.style.display = 'none';
        console.log("✅ Menú cerrado");
    };
    
    // Corregir el botón de menú
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        const newMenuToggle = menuToggle.cloneNode(true);
        menuToggle.parentNode.replaceChild(newMenuToggle, menuToggle);
        
        newMenuToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            window.abrirMenu();
        });
        
        console.log("✅ Botón de menú corregido");
    }
    
    // Corregir el overlay para cerrar
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) {
        const newOverlay = overlay.cloneNode(true);
        overlay.parentNode.replaceChild(newOverlay, overlay);
        
        newOverlay.addEventListener('click', function() {
            window.cerrarMenu();
        });
        
        console.log("✅ Overlay corregido");
    }
    
    // Corregir botón de cerrar del sidebar
    const sidebarClose = document.getElementById('sidebar-close');
    if (sidebarClose) {
        const newSidebarClose = sidebarClose.cloneNode(true);
        sidebarClose.parentNode.replaceChild(newSidebarClose, sidebarClose);
        
        newSidebarClose.addEventListener('click', function() {
            window.cerrarMenu();
        });
        
        console.log("✅ Botón de cerrar sidebar corregido");
    }
    
    // Agregar botón flotante de cierre de sesión
    function addFloatingLogoutButton() {
        if (document.getElementById('floating-logout')) return;
        
        const floatBtn = document.createElement('button');
        floatBtn.id = 'floating-logout';
        floatBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Cerrar Sesión';
        floatBtn.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #EF5350;
            color: white;
            border: none;
            border-radius: 40px;
            padding: 12px 25px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 10px;
        `;
        
        floatBtn.onclick = async function() {
            const confirmed = await PopupManager.showConfirmation('Cerrar Sesión', '¿Estás seguro?', 'Cerrar Sesión', 'Cancelar');
            if (confirmed) {
                await AppState.auth.signOut();
                location.reload();
            }
        };
        
        document.body.appendChild(floatBtn);
        console.log("✅ Botón flotante agregado");
    }
    
    setTimeout(addFloatingLogoutButton, 1000);
})();

// ============================================
// INICIALIZAR APLICACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    window.eduTrackApp = new EduTrackApp();
    
    console.log("📌 Para crear el primer administrador, ejecuta: createFirstAdmin()");
    
    setTimeout(() => {
        if (AppState.firebaseInitialized) {
            setupAssignSubjectModal();
        }
    }, 2000);
});