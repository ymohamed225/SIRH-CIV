const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, '../frontend/public')));
app.use(express.static(path.join(__dirname, '../frontend/dist')));
app.use(express.static(path.join(__dirname, '../frontend')));

// --- UTILS ---
function queryAll(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// --- API ROUTES ---

// 1. Get ALL data (Composite Endpoint for current Frontend compatibility)
app.get('/api/sirh-data', async (req, res) => {
    try {
        const [settings, employees, leaves, recruitment, applications, attendance, evaluations, contracts, users, trainings, documents, payrollHistory, advances, disciplinaryActions] = await Promise.all([
            queryAll("SELECT * FROM settings WHERE id = 1"),
            queryAll("SELECT * FROM employees"),
            queryAll("SELECT * FROM leaves"),
            queryAll("SELECT * FROM recruitment"),
            queryAll("SELECT * FROM applications"),
            queryAll("SELECT * FROM attendance"),
            queryAll("SELECT * FROM evaluations"),
            queryAll("SELECT * FROM contracts"),
            queryAll("SELECT id, name, email, role, empId, status, dateCreated FROM users"),
            queryAll("SELECT * FROM trainings ORDER BY date DESC"),
            queryAll("SELECT * FROM documents ORDER BY date DESC"),
            queryAll("SELECT * FROM payroll_history ORDER BY dateCloture DESC"),
            queryAll("SELECT * FROM advances"),
            queryAll("SELECT * FROM disciplinary_actions ORDER BY dateEmission DESC")
        ]);

        res.json({
            currentSite: 'all',
            currentModule: 'dashboard',
            settings: settings[0] || {},
            employees,
            leaves,
            recruitment,
            applications,
            attendance,
            evaluations,
            contracts,
            users,
            trainings,
            documents,
            payrollHistory,
            advances,
            disciplinaryActions
        });
    } catch (error) {
        console.error('Database fetch error:', error);
        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

// --- AUTH & USER MANAGEMENT ---

app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    db.get("SELECT id, name, email, role, empId, status FROM users WHERE email = ? AND password = ?", 
        [email, password], (err, user) => {
            if (err) return res.status(500).json({ error: err.message });
            if (!user) return res.status(401).json({ error: "Identifiants incorrects" });
            res.json(user);
        });
});

app.post('/api/users', (req, res) => {
    const { name, email, password, role, empId } = req.body;
    db.run(`INSERT INTO users (name, email, password, role, empId, dateCreated) VALUES (?,?,?,?,?,?)`,
        [name, email, password, role, empId, new Date().toISOString()],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Utilisateur créé' });
        });
});

app.delete('/api/users/:id', (req, res) => {
    db.run("DELETE FROM users WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Utilisateur supprimé' });
    });
});

app.put('/api/users/:id', (req, res) => {
    const { name, email, role, status } = req.body;
    db.run("UPDATE users SET name = ?, email = ?, role = ?, status = ? WHERE id = ?",
        [name, email, role, status, req.params.id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Utilisateur mis à jour' });
        });
});

// Create user account from employee
app.post('/api/users/from-employee/:empId', (req, res) => {
    const empId = req.params.empId;
    
    db.get("SELECT * FROM employees WHERE id = ?", [empId], (err, employee) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!employee) return res.status(404).json({ error: "Employé non trouvé" });
        
        // Check if user already exists for this employee
        db.get("SELECT * FROM users WHERE empId = ?", [empId], (err, existingUser) => {
            if (err) return res.status(500).json({ error: err.message });
            if (existingUser) return res.status(400).json({ error: "Un compte existe déjà pour cet employé" });
            
            // Create user account from employee data
            const username = employee.username || employee.email || `${employee.nom.toLowerCase()}.${employee.prenoms.toLowerCase()}`;
            const password = employee.password || 'password123'; // Default password if not set
            const status = employee.statut === 'Actif' && employee.compteActif === 1 ? 'Actif' : 'Inactif';
            
            db.run(`INSERT INTO users (name, email, password, role, empId, status, dateCreated) VALUES (?,?,?,?,?,?,?)`,
                [`${employee.nom} ${employee.prenoms}`, employee.email, password, 'employee', empId, status, new Date().toISOString()],
                function(err) {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ id: this.lastID, message: 'Compte utilisateur créé à partir de l\'employé' });
                });
        });
    });
});

// Sync user account status with employee contract status
app.post('/api/users/sync-employee-status', (req, res) => {
    // Sync all employee user accounts with their contract status
    db.all("SELECT u.id, u.empId, e.statut, e.compteActif FROM users u JOIN employees e ON u.empId = e.id WHERE u.role = 'employee'", (err, userEmployees) => {
        if (err) return res.status(500).json({ error: err.message });
        
        let updatedCount = 0;
        const updates = userEmployees.map(ue => {
            const newStatus = (ue.statut === 'Actif' && ue.compteActif === 1) ? 'Actif' : 'Inactif';
            return new Promise((resolve, reject) => {
                db.run("UPDATE users SET status = ? WHERE id = ?", [newStatus, ue.id], (err) => {
                    if (err) reject(err);
                    else {
                        updatedCount++;
                        resolve();
                    }
                });
            });
        });
        
        Promise.all(updates)
            .then(() => res.json({ message: `${updatedCount} comptes synchronisés avec le statut des contrats` }))
            .catch(err => res.status(500).json({ error: err.message }));
    });
});

app.patch('/api/users/:id/password', (req, res) => {
    const { currentPassword, newPassword } = req.body;
    db.get("SELECT password FROM users WHERE id = ?", [req.params.id], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: "Utilisateur non trouvé" });
        if (user.password !== currentPassword) return res.status(401).json({ error: "Mot de passe actuel incorrect" });
        
        db.run("UPDATE users SET password = ? WHERE id = ?", [newPassword, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Mot de passe mis à jour avec succès' });
        });
    });
});


// 2. Simple POST to update individual entities (Simulation for now)
// In a "Complet" dev, we would have /api/employees POST, etc.
// For now, to keep the "Auto-save" working, we provide a bulk handler
app.post('/api/sirh-data', async (req, res) => {
    const data = req.body;
    
    try {
        if (data.settings) {
            const s = data.settings;
            db.run(`UPDATE settings SET companyName=?, rc=?, cc=?, cnps_employer=?, address=?, phone=?, email=? WHERE id=1`,
                [s.companyName, s.rc, s.cc, s.cnps_employer, s.address, s.phone, s.email]);
        }
        
        res.json({ message: 'Sync successful' });
    } catch (error) {
        res.status(500).json({ error: 'Sync failed' });
    }
});

// 3. Specific Endpoints (The "Real" Full-stack way)

// Add Attendance (Pointage)
app.post('/api/attendance', (req, res) => {
    const { empId, matricule, nom, type, timestamp, site } = req.body;
    db.run(`INSERT INTO attendance (empId, matricule, nom, type, timestamp, site) VALUES (?,?,?,?,?,?)`,
        [empId, matricule, nom, type, timestamp, site],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Pointage enregistré' });
        });
});

// Add Leave Request
app.post('/api/leaves', (req, res) => {
    const { empId, type, debut, fin, duree, statut, motif } = req.body;
    db.run(`INSERT INTO leaves (empId, type, debut, fin, duree, statut, motif) VALUES (?,?,?,?,?,?,?)`,
        [empId, type, debut, fin, duree, statut, motif],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Demande de congé enregistrée' });
        });
});

// Add Application
app.post('/api/applications', (req, res) => {
    const { offerId, nom, prenoms, email, telephone, cv, lm, date, statut, motivation } = req.body;
    db.run(`INSERT INTO applications (offerId, nom, prenoms, email, telephone, cv, lm, date, statut, motivation) VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [offerId, nom, prenoms || '', email, telephone, cv || '', lm || '', date, statut || 'Nouveau', motivation || ''],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            // Increment candidates count in recruitment table
            db.run(`UPDATE recruitment SET candidats = candidats + 1 WHERE id = ?`, [offerId]);
            res.json({ id: this.lastID, message: 'Candidature transmise' });
        });
});

// --- EMPLOYEE LOGIN ---
app.post('/api/employee/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Nom d\'utilisateur et mot de passe requis' });
    }
    
    db.get("SELECT * FROM employees WHERE username = ? AND password = ?", [username, password], (err, employee) => {
        if (err) {
            console.error('Login error:', err);
            return res.status(500).json({ error: err.message });
        }
        
        if (!employee) {
            return res.status(401).json({ error: 'Identifiants incorrects' });
        }
        
        if (employee.compteActif === 0) {
            return res.status(403).json({ error: 'Compte bloqué. Veuillez contacter l\'administration.' });
        }
        
        // Return employee data without password
        const { password: _, ...employeeData } = employee;
        res.json({ employee: employeeData, message: 'Connexion réussie' });
    });
});

// Sync user account when employee contract is terminated
app.patch('/api/employees/:id', (req, res) => {
    const { statut, compteActif } = req.body;
    
    if (!statut && !compteActif) {
        return res.status(400).json({ error: 'Au moins un champ à mettre à jour requis' });
    }
    
    // Build update query dynamically
    const updates = [];
    const values = [];
    
    if (statut) {
        updates.push('statut = ?');
        values.push(statut);
    }
    
    if (compteActif !== undefined) {
        updates.push('compteActif = ?');
        values.push(compteActif);
    }
    
    values.push(req.params.id);
    
    db.run(`UPDATE employees SET ${updates.join(', ')} WHERE id = ?`, values, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        
        // If contract is being terminated, sync user account status
        if (statut === 'Inactif' || compteActif === 0) {
            db.run("UPDATE users SET status = 'Inactif' WHERE empId = ?", [req.params.id], (err) => {
                if (err) console.error('Error syncing user status:', err);
            });
        }
        
        res.json({ message: 'Employé mis à jour' });
    });
});

// --- EMPLOYEES ---
app.post('/api/employees', (req, res) => {
    const e = req.body;
    
    // Validation du salaire minimum (SMIC Côte d'Ivoire: 75 000 FCFA)
    if (e.salaireBase && e.salaireBase < 75000) {
        return res.status(400).json({ error: 'Le salaire ne peut pas être inférieur au SMIC (75 000 FCFA)' });
    }
    
    db.run(`INSERT INTO employees (matricule, nom, prenoms, poste, departement, site, type, statut, dateEmbauche, salaireBase, sexe, telephone, email, cnps, nbEnfants, situationMatrimoniale, rib, photo, username, password, compteActif, nationalite, modePaiement, numeroMobileMoney) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [e.matricule, e.nom, e.prenoms, e.poste, e.departement, e.site, e.type, 'Actif', e.dateEmbauche, e.salaireBase, e.sexe, e.telephone, e.email, e.cnps, e.nbEnfants, e.situationMatrimoniale || 'Célibataire', e.rib || null, e.photo || null, e.username || null, e.password || null, 1, e.nationalite || 'Ivoirienne', e.modePaiement || 'Virement Bancaire', e.numeroMobileMoney || null],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Employé ajouté' });
        }
    );
});

app.patch('/api/employees/:id', (req, res) => {
    const { statut, compteActif } = req.body;
    
    if (statut === 'Inactif' && compteActif !== undefined) {
        // Terminate contract and block account
        db.run("UPDATE employees SET statut = ?, compteActif = ? WHERE id = ?", [statut, compteActif, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Contrat résilié et compte bloqué' });
        });
    } else if (statut) {
        // Just update status
        db.run("UPDATE employees SET statut = ? WHERE id = ?", [statut, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Statut mis à jour' });
        });
    } else {
        return res.status(400).json({ error: 'Paramètre manquant' });
    }
});

app.put('/api/employees/:id', (req, res) => {
    const e = req.body;
    console.log('PUT /api/employees/:id - ID:', req.params.id, 'Body:', e);
    
    // Validation du salaire minimum
    if (e.salaireBase && e.salaireBase < 75000) {
        return res.status(400).json({ error: 'Le salaire ne peut pas être inférieur au SMIC (75 000 FCFA)' });
    }
    
    db.run(`UPDATE employees SET matricule = ?, nom = ?, prenoms = ?, poste = ?, departement = ?, site = ?, type = ?, dateEmbauche = ?, salaireBase = ?, sexe = ?, telephone = ?, email = ?, cnps = ?, nbEnfants = ?, situationMatrimoniale = ?, rib = ?, photo = ?, username = ?, password = ?, compteActif = ?, nationalite = ?, modePaiement = ?, numeroMobileMoney = ? WHERE id = ?`,
        [e.matricule, e.nom, e.prenoms, e.poste, e.departement, e.site, e.type, e.dateEmbauche, e.salaireBase, e.sexe, e.telephone, e.email, e.cnps, e.nbEnfants, e.situationMatrimoniale || 'Célibataire', e.rib || null, e.photo || null, e.username || null, e.password || null, e.compteActif !== undefined ? e.compteActif : 1, e.nationalite || 'Ivoirienne', e.modePaiement || 'Virement Bancaire', e.numeroMobileMoney || null, req.params.id],
        function(err) {
            if (err) {
                console.error('UPDATE error:', err);
                return res.status(500).json({ error: err.message });
            }
            console.log('UPDATE successful, rows affected:', this.changes);
            res.json({ message: 'Employé mis à jour' });
        }
    );
});

app.delete('/api/employees/:id', (req, res) => {
    db.run("DELETE FROM employees WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Employé supprimé' });
    });
});

// --- LEAVES ---
app.patch('/api/leaves/:id', (req, res) => {
    const { statut } = req.body;
    db.run("UPDATE leaves SET statut = ? WHERE id = ?", [statut, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        
        // Si approuvé, on peut mettre à jour le statut de l'employé
        if (statut === 'Approuvé') {
            db.get("SELECT empId FROM leaves WHERE id = ?", [req.params.id], (err, row) => {
                if (row) db.run("UPDATE employees SET statut = 'En congé' WHERE id = ?", [row.empId]);
            });
        }
        res.json({ message: 'Décision enregistrée' });
    });
});

// --- RECRUITMENT ---
app.post('/api/recruitment', (req, res) => {
    const { poste, departement, site, type, competences, experience, criteres } = req.body;
    db.run(`INSERT INTO recruitment (poste, departement, site, type, statut, competences, experience, criteres, dateCreation) VALUES (?,?,?,?,?,?,?,?,?)`,
        [poste, departement, site, type, 'Ouvert', competences || '', experience || '', criteres || '', new Date().toISOString()],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Offre publiée' });
        });
});

app.patch('/api/recruitment/:id', (req, res) => {
    const { statut } = req.body;
    db.run("UPDATE recruitment SET statut = ? WHERE id = ?", [statut, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Offre mise à jour' });
    });
});

app.delete('/api/recruitment/:id', (req, res) => {
    db.run("DELETE FROM recruitment WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Offre supprimée' });
    });
});

// --- APPLICATIONS ---
app.patch('/api/applications/:id', (req, res) => {
    const { statut } = req.body;
    db.run("UPDATE applications SET statut = ? WHERE id = ?", [statut, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Statut de candidature mis à jour' });
    });
});

app.delete('/api/applications/:id', (req, res) => {
    db.run("DELETE FROM applications WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Candidature supprimée' });
    });
});

// --- EVALUATIONS ---
app.post('/api/evaluations', (req, res) => {
    const { empId, periode, competence, rendement, assiduite, comportement, note, statut, commentaire } = req.body;
    db.run(`INSERT INTO evaluations (empId, periode, competence, rendement, assiduite, comportement, note, statut, commentaire) VALUES (?,?,?,?,?,?,?,?,?)`,
        [empId, periode, competence, rendement, assiduite, comportement, note, statut, commentaire],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Évaluation enregistrée' });
        });
});

// --- ADVANCES ---
app.post('/api/advances', (req, res) => {
    const { empId, montant, dateDemande, moisRemboursement, motif, statut } = req.body;
    const initialStatut = statut || 'En attente';
    db.run(`INSERT INTO advances (empId, montant, dateDemande, moisRemboursement, statut, motif, resteAPayer) VALUES (?,?,?,?,?,?,?)`,
        [empId, montant, dateDemande || new Date().toISOString().split('T')[0], moisRemboursement, initialStatut, motif || '', montant],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Demande d\'avance enregistrée' });
        });
});

app.patch('/api/advances/:id', (req, res) => {
    const { statut, resteAPayer } = req.body;
    db.run("UPDATE advances SET statut = COALESCE(?, statut), resteAPayer = COALESCE(?, resteAPayer) WHERE id = ?",
        [statut, resteAPayer, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Avance mise à jour' });
        });
});

app.delete('/api/advances/:id', (req, res) => {
    db.run("DELETE FROM advances WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Avance supprimée' });
    });
});

// --- DISCIPLINARY ACTIONS ---
app.get('/api/disciplinary', (req, res) => {
    db.all("SELECT * FROM disciplinary_actions ORDER BY dateEmission DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/disciplinary', (req, res) => {
    const { empId, type, dateEmission, motif, reponseSalarie, dateReponse, statut, dateCloture, sanction } = req.body;
    db.run(`INSERT INTO disciplinary_actions (empId, type, dateEmission, motif, reponseSalarie, dateReponse, statut, dateCloture, sanction) VALUES (?,?,?,?,?,?,?,?,?)`,
        [empId, type, dateEmission || new Date().toISOString().split('T')[0], motif || '', reponseSalarie || '', dateReponse || '', statut || 'En attente de réponse', dateCloture || '', sanction || ''],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Action disciplinaire enregistrée' });
        });
});

app.patch('/api/disciplinary/:id', (req, res) => {
    const { type, motif, reponseSalarie, dateReponse, statut, dateCloture, sanction } = req.body;
    const updates = [];
    const params = [];
    
    if (type !== undefined) { updates.push("type = ?"); params.push(type); }
    if (motif !== undefined) { updates.push("motif = ?"); params.push(motif); }
    if (reponseSalarie !== undefined) { updates.push("reponseSalarie = ?"); params.push(reponseSalarie); }
    if (dateReponse !== undefined) { updates.push("dateReponse = ?"); params.push(dateReponse); }
    if (statut !== undefined) { updates.push("statut = ?"); params.push(statut); }
    if (dateCloture !== undefined) { updates.push("dateCloture = ?"); params.push(dateCloture); }
    if (sanction !== undefined) { updates.push("sanction = ?"); params.push(sanction); }
    
    if (updates.length === 0) return res.status(400).json({ error: "Aucun champ fourni" });
    params.push(req.params.id);
    
    db.run(`UPDATE disciplinary_actions SET ${updates.join(', ')} WHERE id = ?`, params, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Action disciplinaire mise à jour' });
    });
});

app.delete('/api/disciplinary/:id', (req, res) => {
    db.run("DELETE FROM disciplinary_actions WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Action disciplinaire supprimée' });
    });
});

// --- PAYROLL ---
app.post('/api/payroll/close', async (req, res) => {
    try {
        const { periode, masseNette, masseBrute, nbEmployes } = req.body;
        const now = new Date();
        const defaultPeriode = periode || now.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
        db.run(`INSERT INTO payroll_history (periode, dateCloture, masseNette, masseBrute, nbEmployes) VALUES (?,?,?,?,?)`,
            [defaultPeriode, now.toISOString(), masseNette || 0, masseBrute || 0, nbEmployes || 0],
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ id: this.lastID, message: 'Mois de paie clôturé et archivé', periode: defaultPeriode });
            });
    } catch (error) {
        res.status(500).json({ error: 'Échec de la clôture de paie' });
    }
});

// --- CONTRACTS ---
app.post('/api/contracts', (req, res) => {
    const { empId, type, debut, fin, salaireAnnuel } = req.body;
    db.run(`INSERT INTO contracts (empId, type, debut, fin, statut, salaireAnnuel) VALUES (?,?,?,?,'Actif',?)`,
        [empId, type, debut, fin, salaireAnnuel],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Contrat généré' });
        });
});

// --- TRAININGS ---
app.post('/api/trainings', (req, res) => {
    const { titre, departement, date, participants, statut } = req.body;
    db.run(`INSERT INTO trainings (titre, departement, date, participants, statut) VALUES (?,?,?,?,?)`,
        [titre, departement, date, participants || 0, statut || 'Planifiée'],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Formation planifiée' });
        });
});

app.patch('/api/trainings/:id', (req, res) => {
    const { statut, participants } = req.body;
    db.run("UPDATE trainings SET statut = COALESCE(?, statut), participants = COALESCE(?, participants) WHERE id = ?",
        [statut, participants, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Formation mise à jour' });
        });
});

app.delete('/api/trainings/:id', (req, res) => {
    db.run("DELETE FROM trainings WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Formation supprimée' });
    });
});

// --- DOCUMENTS ---
app.post('/api/documents', (req, res) => {
    const { nom, type, taille, dossier, date } = req.body;
    db.run(`INSERT INTO documents (nom, type, taille, dossier, date) VALUES (?,?,?,?,?)`,
        [nom, type, taille || '0 KB', dossier || 'Ressources Humaines', date || new Date().toISOString().split('T')[0]],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Document ajouté' });
        });
});

app.delete('/api/documents/:id', (req, res) => {
    db.run("DELETE FROM documents WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Document supprimé' });
    });
});

app.listen(PORT, () => {
    console.log(`SIRH FULL-STACK Backend running at http://localhost:${PORT}`);
});


// Update employee certificate permissions
app.patch('/api/employees/:id/certificates', (req, res) => {
    const { attestationTravail, attestationStage, attestationSalaire } = req.body;
    db.run('UPDATE employees SET attestationTravail = ?, attestationStage = ?, attestationSalaire = ? WHERE id = ?',
        [attestationTravail || 0, attestationStage || 0, attestationSalaire || 0, req.params.id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Permissions d attestation mises � jour' });
        });
});




