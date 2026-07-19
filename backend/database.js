const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'sirh.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to SQLite:', err.message);
    } else {
        console.log('Connected to SIRH SQLite database.');
        initSchema();
    }
});

function initSchema() {
    db.serialize(() => {
        // SETTINGS
        db.run(`CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY,
            companyName TEXT,
            rc TEXT,
            cc TEXT,
            cnps_employer TEXT,
            address TEXT,
            phone TEXT,
            email TEXT,
            logo TEXT
        )`);

        // EMPLOYEES
        db.run(`CREATE TABLE IF NOT EXISTS employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            matricule TEXT UNIQUE,
            nom TEXT,
            prenoms TEXT,
            poste TEXT,
            departement TEXT,
            site TEXT,
            type TEXT,
            statut TEXT,
            dateEmbauche TEXT,
            salaireBase REAL,
            sexe TEXT,
            telephone TEXT,
            email TEXT,
            cnps TEXT,
            nbEnfants INTEGER,
            situationMatrimoniale TEXT DEFAULT 'Célibataire',
            rib TEXT,
            attestationTravail INTEGER DEFAULT 0,
            attestationStage INTEGER DEFAULT 0,
            attestationSalaire INTEGER DEFAULT 0,
            photo TEXT,
            username TEXT UNIQUE,
            password TEXT,
            compteActif INTEGER DEFAULT 1
        )`);

        // LEAVES
        db.run(`CREATE TABLE IF NOT EXISTS leaves (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            empId INTEGER,
            type TEXT,
            debut TEXT,
            fin TEXT,
            duree INTEGER,
            statut TEXT,
            motif TEXT,
            FOREIGN KEY(empId) REFERENCES employees(id)
        )`);

        // RECRUITMENT (Offers)
        db.run(`CREATE TABLE IF NOT EXISTS recruitment (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            poste TEXT,
            departement TEXT,
            site TEXT,
            type TEXT,
            statut TEXT,
            competences TEXT DEFAULT '',
            experience TEXT DEFAULT '',
            criteres TEXT DEFAULT '',
            candidats INTEGER DEFAULT 0,
            dateCreation TEXT,
            dateFin TEXT
        )`);

        // APPLICATIONS
        db.run(`CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            offerId INTEGER,
            nom TEXT,
            prenoms TEXT,
            email TEXT,
            telephone TEXT,
            cv TEXT, -- Base64
            lm TEXT, -- Base64
            date TEXT,
            statut TEXT,
            motivation TEXT,
            FOREIGN KEY(offerId) REFERENCES recruitment(id)
        )`);

        // ATTENDANCE
        db.run(`CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            empId INTEGER,
            matricule TEXT,
            nom TEXT,
            type TEXT,
            timestamp TEXT,
            site TEXT,
            FOREIGN KEY(empId) REFERENCES employees(id)
        )`);

        // EVALUATIONS
        db.run(`CREATE TABLE IF NOT EXISTS evaluations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            empId INTEGER,
            periode TEXT,
            competence INTEGER,
            rendement INTEGER,
            assiduite INTEGER,
            comportement INTEGER,
            note REAL,
            statut TEXT,
            commentaire TEXT,
            FOREIGN KEY(empId) REFERENCES employees(id)
        )`);

        // CONTRACTS
        db.run(`CREATE TABLE IF NOT EXISTS contracts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            empId INTEGER,
            type TEXT,
            debut TEXT,
            fin TEXT,
            statut TEXT,
            salaireAnnuel REAL,
            FOREIGN KEY(empId) REFERENCES employees(id)
        )`);

        // TRAININGS
        db.run(`CREATE TABLE IF NOT EXISTS trainings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titre TEXT,
            departement TEXT,
            date TEXT,
            participants INTEGER DEFAULT 0,
            statut TEXT DEFAULT 'Planifiée'
        )`);

        // DOCUMENTS
        db.run(`CREATE TABLE IF NOT EXISTS documents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nom TEXT,
            type TEXT,
            taille TEXT,
            dossier TEXT DEFAULT 'Ressources Humaines',
            date TEXT
        )`);

        // PAYROLL HISTORY
        db.run(`CREATE TABLE IF NOT EXISTS payroll_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            periode TEXT,
            dateCloture TEXT,
            masseNette REAL,
            masseBrute REAL,
            nbEmployes INTEGER
        )`);

        // USERS
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT UNIQUE,
            password TEXT,
            role TEXT, -- 'admin', 'assistant', 'employee'
            empId INTEGER, -- Link to employees table if role is employee
            status TEXT DEFAULT 'Actif',
            dateCreated TEXT,
            FOREIGN KEY(empId) REFERENCES employees(id)
        )`);

        // ADVANCES (Avances & Prêts sur salaire)
        db.run(`CREATE TABLE IF NOT EXISTS advances (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            empId INTEGER,
            montant REAL,
            dateDemande TEXT,
            moisRemboursement TEXT,
            statut TEXT DEFAULT 'En attente',
            motif TEXT,
            resteAPayer REAL,
            FOREIGN KEY(empId) REFERENCES employees(id)
        )`);

        // DISCIPLINARY ACTIONS
        db.run(`CREATE TABLE IF NOT EXISTS disciplinary_actions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            empId INTEGER,
            type TEXT,
            dateEmission TEXT,
            motif TEXT,
            reponseSalarie TEXT,
            dateReponse TEXT,
            statut TEXT DEFAULT 'En attente de réponse',
            dateCloture TEXT,
            sanction TEXT,
            FOREIGN KEY(empId) REFERENCES employees(id)
        )`);

        // Upgrade database schema dynamically for existing employees table
        db.run("ALTER TABLE employees ADD COLUMN situationMatrimoniale TEXT DEFAULT 'Célibataire'", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN rib TEXT", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN attestationTravail INTEGER DEFAULT 0", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN attestationStage INTEGER DEFAULT 0", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN attestationSalaire INTEGER DEFAULT 0", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN photo TEXT", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN username TEXT", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN password TEXT", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN compteActif INTEGER DEFAULT 1", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN nationalite TEXT DEFAULT 'Ivoirienne'", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN modePaiement TEXT DEFAULT 'Virement Bancaire'", (err) => {});
        db.run("ALTER TABLE employees ADD COLUMN numeroMobileMoney TEXT", (err) => {});

        [
            ["competences", "TEXT DEFAULT ''"],
            ["experience", "TEXT DEFAULT ''"],
            ["criteres", "TEXT DEFAULT ''"],
            ["dateFin", "TEXT"]
        ].forEach(([column, definition]) => {
            db.run(`ALTER TABLE recruitment ADD COLUMN ${column} ${definition}`, (err) => {});
        });

        // Seed initial data if employees table is empty or has very few records
        db.get("SELECT count(*) as count FROM employees", (err, row) => {
            if (row && row.count < 5) {
                console.log("Database contains few records. Resetting and seeding full Ivory Coast dataset...");
                db.serialize(() => {
                    db.run("DELETE FROM employees");
                    db.run("DELETE FROM contracts");
                    db.run("DELETE FROM leaves");
                    db.run("DELETE FROM recruitment");
                    db.run("DELETE FROM evaluations");
                    db.run("DELETE FROM settings");
                    db.run("DELETE FROM trainings");
                    db.run("DELETE FROM documents");
                    db.run("DELETE FROM users");
                    seedData();
                    ensureDemoUsers();
                    seedTrainingsAndDocuments();
                });
            }
        });
    });
}

function ensureDemoUsers() {
    db.get("SELECT count(*) as count FROM users WHERE role = 'admin'", (err, row) => {
        if (row && row.count === 0) {
            console.log("Creating default admin account...");
            db.run(`INSERT INTO users (name, email, password, role, dateCreated) 
                    VALUES ('Super Admin', 'admin@sirh.ci', 'admin123', 'admin', ?)`, 
                    [new Date().toISOString()]);
        }
    });

    db.get("SELECT count(*) as count FROM users WHERE email = 'employe@sirh.ci'", (err, row) => {
        if (row && row.count === 0) {
            db.get("SELECT id FROM employees WHERE matricule = 'EMP-001'", (err, emp) => {
                if (emp) {
                    console.log("Creating default employee account...");
                    db.run(`INSERT INTO users (name, email, password, role, empId, dateCreated) 
                            VALUES ('Jean-Baptiste Kouamé', 'employe@sirh.ci', 'employe', 'employee', ?, ?)`,
                            [emp.id, new Date().toISOString()]);
                }
            });
        }
    });
}

function seedTrainingsAndDocuments() {
    db.get("SELECT count(*) as count FROM trainings", (err, row) => {
        if (row && row.count === 0) {
            const trainings = [
                ['Gestion de la Paie CI', 'Comptabilité', '2026-07-15', 4, 'Planifiée'],
                ['Sécurité Incendie & Secourisme', 'Sécurité', '2026-06-20', 12, 'En cours'],
                ['Lecture de Plans BTP', 'BTP', '2026-05-10', 8, 'Terminée']
            ];
            const stmt = db.prepare(`INSERT INTO trainings (titre, departement, date, participants, statut) VALUES (?,?,?,?,?)`);
            trainings.forEach(t => stmt.run(t));
            stmt.finalize();
        }
    });

    db.get("SELECT count(*) as count FROM documents", (err, row) => {
        if (row && row.count === 0) {
            const docs = [
                ['Règlement Intérieur 2024.pdf', 'PDF', '2.4 MB', 'Ressources Humaines', '2024-01-10'],
                ['Modèle Contrat Stage.docx', 'DOCX', '1.1 MB', 'Modèles', '2024-03-15'],
                ['Tableau Cotisation CNPS.pdf', 'PDF', '850 KB', 'Comptabilité', '2024-05-20']
            ];
            const stmt = db.prepare(`INSERT INTO documents (nom, type, taille, dossier, date) VALUES (?,?,?,?,?)`);
            docs.forEach(d => stmt.run(d));
            stmt.finalize();
        }
    });
}

function seedData() {
    console.log("Seeding rich Ivory Coast data...");
    
    // 1. Seed Settings
    db.run(`INSERT INTO settings (id, companyName, rc, cc, cnps_employer, address, phone, email) 
            VALUES (1, 'ENTREPRISE IVOIRIENNE SAS', 'CI-ABJ-03-2024-B12-12345', '2401234 A', '12345678', 'Abidjan, Plateau, Avenue Marchand', '+225 27 20 00 00 00', 'contact@entreprise.ci')`);

    // 2. Seed 12 Employees
    const emps = [
        ['EMP-001', 'Kouamé', 'Jean-Baptiste', 'Comptable Senior', 'Comptabilité', 'abidjan', 'CDI', 'Actif', '2020-03-15', 450000, 'M', '+225 07 08 09 10 11', 'jb.kouame@sirh.ci', 'CNPS-12345', 2, 'Marié'],
        ['EMP-002', 'Bamba', 'Aïssatou', 'Agent de sécurité', 'Sécurité', 'yopougon', 'CDI', 'Actif', '2021-06-01', 200000, 'F', '+225 05 12 34 56', 'a.bamba@sirh.ci', 'CNPS-23456', 3, 'Célibataire'],
        ['EMP-003', 'Diabaté', 'Moussa', 'Professeur Mathématiques', 'Pédagogie', 'cocody', 'CDI', 'Actif', '2019-09-01', 380000, 'M', '+225 01 23 45 67', 'm.diabate@sirh.ci', 'CNPS-34567', 1, 'Marié'],
        ['EMP-004', 'Traoré', 'Fatou', 'Responsable RH', 'Ressources Humaines', 'abidjan', 'CDI', 'Actif', '2018-01-10', 550000, 'F', '+225 07 98 76 54', 'f.traore@sirh.ci', 'CNPS-45678', 2, 'Marié'],
        ['EMP-005', 'Koné', 'Ibrahim', 'Chef de chantier', 'BTP', 'bouake', 'CDD', 'Actif', '2023-01-15', 400000, 'M', '+225 01 11 22 33', 'i.kone@sirh.ci', 'CNPS-56789', 4, 'Marié'],
        ['EMP-006', 'Ouattara', 'Adama', 'Agent de sécurité', 'Sécurité', 'abidjan', 'CDI', 'Actif', '2022-02-01', 200000, 'M', '+225 05 44 55 66', 'a.ouattara@sirh.ci', 'CNPS-67890', 0, 'Célibataire'],
        ['EMP-007', 'Dago', 'Marie-Claire', 'Secrétaire de direction', 'Direction', 'cocody', 'CDI', 'Actif', '2020-11-20', 320000, 'F', '+225 07 77 88 99', 'mc.dago@sirh.ci', 'CNPS-78901', 1, 'Célibataire'],
        ['EMP-008', 'Yao', 'Serge', 'Manœuvre BTP', 'BTP', 'bouake', 'CDD', 'Actif', '2023-06-01', 150000, 'M', '+225 01 33 44 55', 's.yao@sirh.ci', 'CNPS-89012', 5, 'Marié'],
        ['EMP-009', 'Coulibaly', 'Awa', 'Directrice école', 'Direction', 'cocody', 'CDI', 'Actif', '2017-09-01', 600000, 'F', '+225 05 66 77 88', 'a.coulibaly@sirh.ci', 'CNPS-90123', 3, 'Veuve'],
        ['EMP-010', 'N\'Guessan', 'Patrick', 'Comptable Junior', 'Comptabilité', 'abidjan', 'Stage', 'Actif', '2024-01-08', 180000, 'M', '+225 07 22 33 44', 'p.nguessan@sirh.ci', '', 0, 'Célibataire'],
        ['EMP-011', 'Konan', 'Brigitte', 'Agent logistique', 'Logistique', 'sanpedro', 'CDI', 'En congé', '2021-04-01', 250000, 'F', '+225 01 55 66 77', 'b.konan@sirh.ci', 'CNPS-11223', 2, 'Marié'],
        ['EMP-012', 'Cissé', 'Abdoulaye', 'Chauffeur', 'Logistique', 'abidjan', 'CDI', 'Actif', '2019-12-01', 220000, 'M', '+225 05 88 99 00', 'a.cisse@sirh.ci', 'CNPS-33445', 3, 'Marié']
    ];
    
    const stmtEmp = db.prepare(`INSERT INTO employees (matricule, nom, prenoms, poste, departement, site, type, statut, dateEmbauche, salaireBase, sexe, telephone, email, cnps, nbEnfants, situationMatrimoniale) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    emps.forEach(e => stmtEmp.run(e));
    stmtEmp.finalize();

    // 3. Seed Contracts matching those employees (empId is sequential 1-indexed in SQLite)
    const contracts = [
        [1, 'CDI', '2020-03-15', '', 'Actif', 5400000],
        [2, 'CDI', '2021-06-01', '', 'Actif', 2400000],
        [3, 'CDI', '2019-09-01', '', 'Actif', 4560000],
        [4, 'CDI', '2018-01-10', '', 'Actif', 6600000],
        [5, 'CDD', '2023-01-15', '2024-01-14', 'Actif', 4800000],
        [8, 'CDD', '2023-06-01', '2023-12-01', 'Expiré', 1800000],
        [10, 'Stage', '2024-01-08', '2024-07-08', 'Actif', 2160000]
    ];
    const stmtContract = db.prepare(`INSERT INTO contracts (empId, type, debut, fin, statut, salaireAnnuel) VALUES (?,?,?,?,?,?)`);
    contracts.forEach(c => stmtContract.run(c));
    stmtContract.finalize();

    // 4. Seed Leaves
    const leaves = [
        [11, 'Congé annuel', '2026-06-10', '2026-06-25', 12, 'Approuvé', 'Voyage familial'],
        [2, 'Congé annuel', '2026-07-01', '2026-07-15', 11, 'En attente', 'Repos annuel'],
        [4, 'Congé maladie', '2026-06-20', '2026-06-28', 6, 'Approuvé', 'Certificat médical'],
        [1, 'Congé annuel', '2026-08-05', '2026-08-20', 12, 'En attente', 'Vacances familiales']
    ];
    const stmtLeave = db.prepare(`INSERT INTO leaves (empId, type, debut, fin, duree, statut, motif) VALUES (?,?,?,?,?,?,?)`);
    leaves.forEach(l => stmtLeave.run(l));
    stmtLeave.finalize();

    // 5. Seed Recruitment (Offers)
    const offers = [
        ['Comptable Senior', 'Comptabilité', 'abidjan', 'CDI', 'Ouvert', 'Excel avancé, paie, fiscalité, audit, Sage', '3 ans minimum', 'Rigueur, reporting, disponibilité immédiate', 15, '2026-05-15'],
        ['Agent de sécurité', 'Sécurité', 'yopougon', 'CDI', 'En cours', 'Surveillance, contrôle d’accès, secourisme, ronde', '2 ans minimum', 'Ponctualité, discipline, bonne condition physique', 32, '2026-05-20'],
        ['Professeur Français', 'Pédagogie', 'cocody', 'CDI', 'Ouvert', 'Enseignement, pédagogie, grammaire, rédaction, programme scolaire', '2 ans minimum', 'Licence, gestion de classe, expression orale', 8, '2026-06-01'],
        ['Chef de chantier', 'BTP', 'bouake', 'CDD', 'Clôturé', 'Lecture de plans, gestion équipe, construction, suivi travaux', '5 ans minimum', 'Leadership, mobilité, respect sécurité chantier', 22, '2026-04-10']
    ];
    const stmtOffer = db.prepare(`INSERT INTO recruitment (poste, departement, site, type, statut, competences, experience, criteres, candidats, dateCreation) VALUES (?,?,?,?,?,?,?,?,?,?)`);
    offers.forEach(o => stmtOffer.run(o));
    stmtOffer.finalize();

    // 6. Seed Evaluations
    const evals = [
        [1, '2026-S1', 4, 4, 5, 4, 4.25, 'Terminée', 'Excellent travail, très rigoureux.'],
        [4, '2026-S1', 5, 5, 5, 5, 5.0, 'Terminée', 'Responsable exemplaire, leader naturel.'],
        [5, '2026-S1', 3, 4, 3, 4, 3.5, 'Terminée', 'Bon travail, progrès attendus en gestion d\'équipe.']
    ];
    const stmtEval = db.prepare(`INSERT INTO evaluations (empId, periode, competence, rendement, assiduite, comportement, note, statut, commentaire) VALUES (?,?,?,?,?,?,?,?,?)`);
    evals.forEach(e => stmtEval.run(e));
    stmtEval.finalize();

    // 7. Seed Advances
    const advances = [
        [1, 100000, '2026-06-15', 'Juin 2026', 'Approuvé', 'Avance pour scolarité', 100000],
        [2, 50000, '2026-06-10', 'Juin 2026', 'Remboursé', 'Frais médicaux', 0],
        [3, 80000, '2026-06-18', 'Juillet 2026', 'En attente', 'Achat équipements', 80000]
    ];
    const stmtAdvance = db.prepare(`INSERT INTO advances (empId, montant, dateDemande, moisRemboursement, statut, motif, resteAPayer) VALUES (?,?,?,?,?,?,?)`);
    advances.forEach(adv => stmtAdvance.run(adv));
    stmtAdvance.finalize();

    // 8. Seed Disciplinary Actions
    const disciplinary = [
        [1, 'Demande d\'explication', '2026-06-12', 'Retards répétés et injustifiés de plus de 30 minutes au cours de la semaine du 8 juin.', 'J\'ai rencontré des perturbations majeures sur le réseau de bus SOTRA suite aux fortes pluies à Abidjan.', '2026-06-13', 'Classé sans suite', '2026-06-14', 'Aucune'],
        [2, 'Demande d\'explication', '2026-07-02', 'Absence non autorisée et non justifiée à votre poste de travail le 1er juillet de 14h à 18h.', '', '', 'En attente de réponse', '', ''],
        [1, 'Avertissement', '2026-07-10', 'Non-respect des consignes de sécurité sur le port des EPI lors des visites sur le chantier de Bouaké.', 'J\'accuse réception de cet avertissement et je veillerai à porter mes équipements de protection systématiquement.', '2026-07-11', 'Sanctionné', '2026-07-12', 'Avertissement Écrit']
    ];
    const stmtDisciplinary = db.prepare(`INSERT INTO disciplinary_actions (empId, type, dateEmission, motif, reponseSalarie, dateReponse, statut, dateCloture, sanction) VALUES (?,?,?,?,?,?,?,?,?)`);
    disciplinary.forEach(d => stmtDisciplinary.run(d));
    stmtDisciplinary.finalize();
}

module.exports = db;
