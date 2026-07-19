/**
 * Générateur de documents RH officiels conformes à la législation ivoirienne.
 * Ouvre une fenêtre d'impression avec une mise en page soignée.
 */

const getCommonStyle = () => `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
  body {
    font-family: 'Plus Jakarta Sans', sans-serif;
    color: #1e293b;
    line-height: 1.6;
    margin: 0;
    padding: 40px;
    background-color: #ffffff;
  }
  .doc-container {
    max-width: 800px;
    margin: 0 auto;
    border: 1px solid #e2e8f0;
    padding: 50px;
    position: relative;
    min-height: 1000px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .header-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 40px;
  }
  .company-info h1 {
    font-family: 'Playfair Display', serif;
    font-size: 20px;
    color: #059669;
    margin: 0 0 5px 0;
    text-transform: uppercase;
  }
  .company-info p {
    font-size: 11px;
    color: #64748b;
    margin: 2px 0;
    line-height: 1.4;
  }
  .doc-date {
    text-align: right;
    font-size: 13px;
    font-weight: 500;
    color: #475569;
    margin-bottom: 40px;
  }
  .doc-title {
    text-align: center;
    font-family: 'Playfair Display', serif;
    font-size: 24px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #0f172a;
    margin-bottom: 50px;
    border-bottom: 2px solid #ea580c;
    padding-bottom: 10px;
    display: inline-block;
    width: 100%;
  }
  .doc-body {
    font-size: 14px;
    color: #334155;
    text-align: justify;
    flex-grow: 1;
  }
  .doc-body p {
    margin-bottom: 20px;
    text-indent: 30px;
  }
  .highlight {
    font-weight: 700;
    color: #0f172a;
  }
  .footer-signature {
    margin-top: 60px;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .signature-block {
    width: 45%;
    text-align: center;
  }
  .signature-title {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    color: #475569;
    margin-bottom: 60px;
  }
  .signature-line {
    font-size: 13px;
    font-weight: 600;
    color: #0f172a;
  }
  .company-seal {
    width: 120px;
    height: 120px;
    border: 2px dashed #059669;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 9px;
    color: #059669;
    font-weight: bold;
    text-transform: uppercase;
    margin: 0 auto;
    opacity: 0.6;
  }
  .no-print-bar {
    max-width: 800px;
    margin: 0 auto 20px auto;
    display: flex;
    justify-content: flex-end;
  }
  .print-btn {
    background-color: #059669;
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    font-weight: bold;
    cursor: pointer;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  @media print {
    body {
      padding: 0;
    }
    .doc-container {
      border: none;
      padding: 0;
    }
    .no-print-bar {
      display: none;
    }
  }
`;

const openPrintWindow = (htmlContent) => {
  const win = window.open('', '_blank');
  win.document.write(htmlContent);
  win.document.close();
};

export const generateAttestationTravail = (emp, company) => {
  const dateStr = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  const html = `
    <html>
      <head>
        <title>Attestation de Travail - ${emp.nom} ${emp.prenoms}</title>
        <style>${getCommonStyle()}</style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="print-btn" onclick="window.print()">Imprimer / Enregistrer PDF</button>
        </div>
        <div class="doc-container">
          <div>
            <table class="header-table">
              <tr>
                <td class="company-info">
                  <h1>${company.companyName || 'ENTREPRISE IVOIRIENNE'}</h1>
                  <p>RC: ${company.rc || '-'}</p>
                  <p>CC: ${company.cc || '-'}</p>
                  <p>CNPS: ${company.cnps_employer || '-'}</p>
                  <p>Adresse: ${company.address || '-'}</p>
                  <p>Tél: ${company.phone || '-'}</p>
                </td>
              </tr>
            </table>

            <div class="doc-date">Abidjan, le ${dateStr}</div>
            <div class="doc-title">Attestation de Travail</div>

            <div class="doc-body">
              <p>Je soussigné, Responsable des Ressources Humaines de la société <span class="highlight">${company.companyName || 'l\'Entreprise'}</span>, atteste par la présante que :</p>
              <p>Monsieur/Madame <span class="highlight">${emp.nom.toUpperCase()} ${emp.prenoms}</span>, de nationalité ${emp.nationalite || 'Ivoirienne'}, est employé(e) au sein de notre entreprise depuis le <span class="highlight">${emp.dateEmbauche || '-'}</span> en qualité de <span class="highlight">${emp.poste}</span>.</p>
              <p>Cette attestation est délivrée à l'intéressé(e) pour servir et valoir ce que de droit.</p>
            </div>
          </div>

          <div class="footer-signature">
            <div class="signature-block">
              <div class="company-seal">Cachet Entreprise</div>
            </div>
            <div class="signature-block">
              <div class="signature-title">La Direction Générale</div>
              <div class="signature-line">Le Responsable RH</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  openPrintWindow(html);
};

export const generateCertificatTravail = (emp, company) => {
  const dateStr = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  const html = `
    <html>
      <head>
        <title>Certificat de Travail - ${emp.nom} ${emp.prenoms}</title>
        <style>${getCommonStyle()}</style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="print-btn" onclick="window.print()">Imprimer / Enregistrer PDF</button>
        </div>
        <div class="doc-container">
          <div>
            <table class="header-table">
              <tr>
                <td class="company-info">
                  <h1>${company.companyName || 'ENTREPRISE IVOIRIENNE'}</h1>
                  <p>RC: ${company.rc || '-'}</p>
                  <p>CC: ${company.cc || '-'}</p>
                  <p>CNPS: ${company.cnps_employer || '-'}</p>
                  <p>Adresse: ${company.address || '-'}</p>
                </td>
              </tr>
            </table>

            <div class="doc-date">Abidjan, le ${dateStr}</div>
            <div class="doc-title">Certificat de Travail</div>

            <div class="doc-body">
              <p>Nous soussignés, <span class="highlight">${company.companyName || 'l\'Entreprise'}</span>, certifions que :</p>
              <p>Monsieur/Madame <span class="highlight">${emp.nom.toUpperCase()} ${emp.prenoms}</span>, immatriculé(e) sous le numéro de CNPS <span class="highlight">${emp.cnps || '-'}</span>, a été employé(e) dans notre société du <span class="highlight">${emp.dateEmbauche || '-'}</span> au <span class="highlight">${new Date().toLocaleDateString('fr-FR')}</span>.</p>
              <p>Durant cette période, Monsieur/Madame ${emp.nom} ${emp.prenoms} a exercé la fonction de <span class="highlight">${emp.poste}</span> avec rigueur et probité.</p>
              <p>Il/Elle nous quitte ce jour libre de tout engagement envers notre entreprise.</p>
              <p>En foi de quoi, nous lui délivrons ce certificat pour servir et valoir ce que de droit.</p>
            </div>
          </div>

          <div class="footer-signature">
            <div class="signature-block">
              <div class="company-seal">Cachet Entreprise</div>
            </div>
            <div class="signature-block">
              <div class="signature-title">La Direction des Ressources Humaines</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  openPrintWindow(html);
};

export const generateAttestationSalaire = (emp, company, payslipDetails) => {
  const dateStr = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  const html = `
    <html>
      <head>
        <title>Attestation de Salaire - ${emp.nom} ${emp.prenoms}</title>
        <style>${getCommonStyle()}</style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="print-btn" onclick="window.print()">Imprimer / Enregistrer PDF</button>
        </div>
        <div class="doc-container">
          <div>
            <table class="header-table">
              <tr>
                <td class="company-info">
                  <h1>${company.companyName || 'ENTREPRISE IVOIRIENNE'}</h1>
                  <p>RC: ${company.rc || '-'}</p>
                  <p>CC: ${company.cc || '-'}</p>
                  <p>CNPS: ${company.cnps_employer || '-'}</p>
                </td>
              </tr>
            </table>

            <div class="doc-date">Abidjan, le ${dateStr}</div>
            <div class="doc-title">Attestation de Salaire</div>

            <div class="doc-body">
              <p>La société <span class="highlight">${company.companyName || 'l\'Entreprise'}</span> atteste que Monsieur/Madame <span class="highlight">${emp.nom.toUpperCase()} ${emp.prenoms}</span> perçoit en contrepartie de ses fonctions de <span class="highlight">${emp.poste}</span> les rémunérations mensuelles suivantes :</p>
              <table style="width: 100%; border-collapse: collapse; margin: 30px 0; font-size: 13px;">
                <tr style="background-color: #f1f2f6; border: 1px solid #dfe6e9;">
                  <th style="padding: 10px; text-align: left; border: 1px solid #dfe6e9;">Rubrique de Paie</th>
                  <th style="padding: 10px; text-align: right; border: 1px solid #dfe6e9;">Montant (FCFA)</th>
                </tr>
                <tr>
                  <td style="padding: 10px; border: 1px solid #dfe6e9;">Salaire de base</td>
                  <td style="padding: 10px; text-align: right; border: 1px solid #dfe6e9; font-weight: bold;">${new Intl.NumberFormat('fr-FR').format(payslipDetails.base)} F CFA</td>
                </tr>
                <tr>
                  <td style="padding: 10px; border: 1px solid #dfe6e9;">Indemnité de logement</td>
                  <td style="padding: 10px; text-align: right; border: 1px solid #dfe6e9;">${new Intl.NumberFormat('fr-FR').format(payslipDetails.logement)} F CFA</td>
                </tr>
                <tr>
                  <td style="padding: 10px; border: 1px solid #dfe6e9;">Indemnité de transport</td>
                  <td style="padding: 10px; text-align: right; border: 1px solid #dfe6e9;">${new Intl.NumberFormat('fr-FR').format(payslipDetails.transport)} F CFA</td>
                </tr>
                <tr style="font-weight: bold; background-color: #e8f5e9; border: 2px solid #059669;">
                  <td style="padding: 10px; border: 1px solid #dfe6e9; color: #0f172a;">Salaire Brut Mensuel</td>
                  <td style="padding: 10px; text-align: right; border: 1px solid #dfe6e9; color: #059669;">${new Intl.NumberFormat('fr-FR').format(payslipDetails.brutTotal)} F CFA</td>
                </tr>
              </table>
              <p>Cette attestation est délivrée pour servir ce que de droit.</p>
            </div>
          </div>

          <div class="footer-signature">
            <div class="signature-block">
              <div class="company-seal">Cachet Entreprise</div>
            </div>
            <div class="signature-block">
              <div class="signature-title">Le Service Comptabilité & Paie</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  openPrintWindow(html);
};

export const generateOrdreMission = (emp, company, missionDetails) => {
  const dateStr = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  const html = `
    <html>
      <head>
        <title>Ordre de Mission - ${emp.nom} ${emp.prenoms}</title>
        <style>${getCommonStyle()}</style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="print-btn" onclick="window.print()">Imprimer / Enregistrer PDF</button>
        </div>
        <div class="doc-container">
          <div>
            <table class="header-table">
              <tr>
                <td class="company-info">
                  <h1>${company.companyName || 'ENTREPRISE IVOIRIENNE'}</h1>
                  <p>RC: ${company.rc || '-'}</p>
                  <p>CC: ${company.cc || '-'}</p>
                </td>
              </tr>
            </table>

            <div class="doc-date">Abidjan, le ${dateStr}</div>
            <div class="doc-title">Ordre de Mission</div>

            <div class="doc-body">
              <p>Il est ordonné par la présente à :</p>
              <p>Monsieur/Madame <span class="highlight">${emp.nom.toUpperCase()} ${emp.prenoms}</span>, occupant le poste de <span class="highlight">${emp.poste}</span> au sein du département <span class="highlight">${emp.departement}</span>, de se rendre en mission professionnelle.</p>
              
              <table style="width: 100%; border-collapse: collapse; margin: 30px 0; font-size: 13px;">
                <tr>
                  <td style="padding: 10px; border: 1px solid #dfe6e9; font-weight: bold; width: 30%;">Objet de la Mission</td>
                  <td style="padding: 10px; border: 1px solid #dfe6e9;">${missionDetails.objet || 'Visite technique / Réunion commerciale'}</td>
                </tr>
                <tr>
                  <td style="padding: 10px; border: 1px solid #dfe6e9; font-weight: bold;">Lieu(x) de Destination</td>
                  <td style="padding: 10px; border: 1px solid #dfe6e9;">${missionDetails.destination || 'Yamoussoukro / San Pédro, Côte d\'Ivoire'}</td>
                </tr>
                <tr>
                  <td style="padding: 10px; border: 1px solid #dfe6e9; font-weight: bold;">Durée de la Mission</td>
                  <td style="padding: 10px; border: 1px solid #dfe6e9;">Du ${missionDetails.debut || '-'} au ${missionDetails.fin || '-'}</td>
                </tr>
                <tr>
                  <td style="padding: 10px; border: 1px solid #dfe6e9; font-weight: bold;">Moyen de Transport</td>
                  <td style="padding: 10px; border: 1px solid #dfe6e9;">${missionDetails.transport || 'Véhicule de service'}</td>
                </tr>
              </table>

              <p>Les autorités administratives, de police et de sécurité routière sont priées de bien vouloir lui faciliter le passage et lui prêter assistance en cas de besoin.</p>
            </div>
          </div>

          <div class="footer-signature">
            <div class="signature-block">
              <div class="company-seal">Cachet Direction</div>
            </div>
            <div class="signature-block">
              <div class="signature-title">L'Employeur</div>
              <div class="signature-line">La Direction Générale</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  openPrintWindow(html);
};

export const generateContratTravail = (emp, company, contract) => {
  const dateStr = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  const typeContratFull = contract.type === 'CDI' ? 'Contrat de Travail à Durée Indéterminée (CDI)' : 
                         contract.type === 'CDD' ? 'Contrat de Travail à Durée Déterminée (CDD)' :
                         'Convention de Stage de Qualification';

  const html = `
    <html>
      <head>
        <title>Contrat de Travail - ${emp.nom} ${emp.prenoms}</title>
        <style>
          ${getCommonStyle()}
          .article-title {
            font-weight: 800;
            color: #0f172a;
            margin-top: 30px;
            font-size: 14px;
            text-transform: uppercase;
            border-left: 3px solid #ea580c;
            padding-left: 10px;
          }
        </style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="print-btn" onclick="window.print()">Imprimer le Contrat</button>
        </div>
        <div class="doc-container">
          <div>
            <table class="header-table">
              <tr>
                <td class="company-info">
                  <h1>${company.companyName || 'ENTREPRISE IVOIRIENNE'}</h1>
                  <p>RC: ${company.rc || '-'}</p>
                  <p>CC: ${company.cc || '-'}</p>
                  <p>Adresse: ${company.address || '-'}</p>
                </td>
              </tr>
            </table>

            <div class="doc-title" style="font-size: 18px;">${typeContratFull}</div>

            <div class="doc-body" style="text-indent: 0;">
              <p>Entre les soussignés :</p>
              <p><span class="highlight">${company.companyName}</span>, société d'adresse ${company.address}, représentée par son Responsable RH, ci-après désignée "L'Employeur", d'une part,</p>
              <p>Et,</p>
              <p>Monsieur/Madame <span class="highlight">${emp.nom.toUpperCase()} ${emp.prenoms}</span>, résidant à ${emp.site || 'Abidjan'}, de nationalité ${emp.nationalite || 'Ivoirienne'}, de situation matrimoniale ${emp.situationMatrimoniale || 'Célibataire'}, ci-après désigné(e) "Le Collaborateur", d'autre part,</p>
              
              <p>Il a été convenu et arrêté ce qui suit :</p>

              <div class="article-title">Article 1 : Engagement et Fonction</div>
              <p>Le Collaborateur est engagé sous réserve d'aptitude médicale à compter du <span class="highlight">${contract.debut || '-'}</span> en qualité de <span class="highlight">${emp.poste}</span> au sein du département <span class="highlight">${emp.departement}</span>.</p>

              <div class="article-title">Article 2 : Durée du Contrat</div>
              <p>${contract.type === 'CDI' ? 
                'Le présent contrat est conclu pour une durée indéterminée.' : 
                `Le présent contrat est conclu pour une durée déterminée, du <span class="highlight">${contract.debut}</span> au <span class="highlight">${contract.fin || '-'}</span>, conformément au Code du Travail de la République de Côte d'Ivoire.`
              }</p>

              <div class="article-title">Article 3 : Rémunération</div>
              <p>En contrepartie de son travail, le Collaborateur percevra un salaire mensuel de base de <span class="highlight">${new Intl.NumberFormat('fr-FR').format(emp.salaireBase || 0)} FCFA</span>, auquel s'ajouteront les indemnités réglementaires applicables dans l'entreprise (logement de 15% et transport obligatoire).</p>

              <div class="article-title">Article 4 : Obligations & Confidentialité</div>
              <p>Le Collaborateur s'engage à respecter le règlement intérieur de l'entreprise et à conserver la plus stricte confidentialité sur toutes les informations stratégiques ou commerciales recueillies dans l'exercice de ses fonctions.</p>
            </div>
          </div>

          <div class="footer-signature">
            <div class="signature-block">
              <div class="signature-title">Le Collaborateur (précédé de "Lu et approuvé")</div>
              <div style="margin-top: 50px; font-size: 10px; color: #94a3b8;">Signature</div>
            </div>
            <div class="signature-block">
              <div class="signature-title">L'Employeur (Pour l'Entreprise)</div>
              <div style="margin-top: 50px; font-size: 10px; color: #94a3b8;">Signature & Cachet</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  openPrintWindow(html);
};

export const generateAttestationStage = (emp, company) => {
  const dateStr = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  const html = `
    <html>
      <head>
        <title>Attestation de Stage - ${emp.nom} ${emp.prenoms}</title>
        <style>${getCommonStyle()}</style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="print-btn" onclick="window.print()">Imprimer / Enregistrer PDF</button>
        </div>
        <div class="doc-container">
          <div>
            <table class="header-table">
              <tr>
                <td class="company-info">
                  <h1>${company.companyName || 'ENTREPRISE IVOIRIENNE'}</h1>
                  <p>RC: ${company.rc || '-'}</p>
                  <p>CC: ${company.cc || '-'}</p>
                  <p>Adresse: ${company.address || '-'}</p>
                </td>
              </tr>
            </table>

            <div class="doc-date">Abidjan, le ${dateStr}</div>
            <div class="doc-title" style="color: #ea580c; border-bottom: 2px solid #ea580c;">Attestation de Stage</div>

            <div class="doc-body">
              <p>Je soussigné, Responsable des Ressources Humaines de la société <span class="highlight">${company.companyName || 'l\'Entreprise'}</span>, atteste par la présente que :</p>
              <p>Monsieur/Madame <span class="highlight">${emp.nom.toUpperCase()} ${emp.prenoms}</span>, a effectué un stage professionnel au sein de notre entreprise en qualité de <span class="highlight">${emp.poste}</span> du <span class="highlight">${emp.dateEmbauche || '-'}</span> au <span class="highlight">${new Date().toLocaleDateString('fr-FR')}</span>.</p>
              <p>Durant toute la période de son stage, Monsieur/Madame ${emp.nom} ${emp.prenoms} a fait preuve de sérieux, de rigueur et d'assiduité dans l'accomplissement des tâches qui lui ont été confiées.</p>
              <p>Cette attestation est délivrée à l'intéressé(e) pour servir et valoir ce que de droit.</p>
            </div>
          </div>

          <div class="footer-signature">
            <div class="signature-block">
              <div class="company-seal">Cachet Entreprise</div>
            </div>
            <div class="signature-block">
              <div class="signature-title">La Direction des Ressources Humaines</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  openPrintWindow(html);
};

export const generateDemandeExplication = (emp, company, deDetails) => {
  const dateStr = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  const html = `
    <html>
      <head>
        <title>Demande d'Explication - ${emp.nom} ${emp.prenoms}</title>
        <style>${getCommonStyle()}</style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="print-btn" onclick="window.print()">Imprimer</button>
        </div>
        <div class="doc-container">
          <div>
            <table class="header-table">
              <tr>
                <td class="company-info">
                  <h1>${company.companyName || 'ENTREPRISE IVOIRIENNE'}</h1>
                  <p>RC: ${company.rc || '-'}</p>
                  <p>CC: ${company.cc || '-'}</p>
                </td>
              </tr>
            </table>

            <div class="doc-date">Abidjan, le ${dateStr}</div>
            <div class="doc-title" style="color: #dc2626; border-bottom: 2px solid #dc2626;">Demande d'Explication Écrite</div>

            <div class="doc-body" style="text-indent: 0;">
              <p>À l'attention de Monsieur/Madame <span class="highlight">${emp.nom.toUpperCase()} ${emp.prenoms}</span></p>
              <p>Poste : ${emp.poste} | Département : ${emp.departement} | Matricule : ${emp.matricule}</p>
              
              <br/>
              <p>Monsieur/Madame,</p>
              <p>Dans le cadre du suivi de la discipline et du bon fonctionnement de notre entreprise, il a été constaté à votre charge les faits suivants :</p>
              
              <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0; font-style: italic; font-size: 13px; color: #7f1d1d;">
                ${deDetails.motif || 'Non-respect des règles de l\'entreprise.'}
              </div>

              <p>Ces agissements étant susceptibles de constituer un manquement à vos obligations professionnelles et contractuelles, nous vous demandons de bien vouloir nous fournir vos explications écrites concernant ces faits sous un délai de <span class="highlight">quarante-huit heures (48h)</span> à compter du jour de la réception de la présente lettre.</p>
              
              <p>À défaut de réponse écrite dans le délai requis, ou si les explications fournies s'avéraient non fondées, nous serions dans l'obligation de prendre à votre encontre une sanction disciplinaire réglementaire, conformément aux dispositions du Code du Travail de la République de Côte d'Ivoire.</p>
              
              <p>Veuillez agréer, Monsieur/Madame, l'assurance de notre considération.</p>
            </div>
          </div>

          <div class="footer-signature" style="margin-top: 40px;">
            <div class="signature-block" style="text-align: left; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; font-size: 10px; color: #64748b;">
              <div style="font-weight: bold; margin-bottom: 20px; text-transform: uppercase;">Accusé de Réception (Salarié)</div>
              <p>Nom complet : ___________________</p>
              <p>Date : _____ / _____ / 2026</p>
              <p>Signature :</p>
            </div>
            <div class="signature-block">
              <div class="signature-title">La Direction Générale</div>
              <div class="signature-line" style="margin-top: 40px;">Responsable des Ressources Humaines</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  openPrintWindow(html);
};

export const generateLettreAvertissement = (emp, company, warningDetails) => {
  const dateStr = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  
  const html = `
    <html>
      <head>
        <title>Notification d'Avertissement - ${emp.nom} ${emp.prenoms}</title>
        <style>${getCommonStyle()}</style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="print-btn" onclick="window.print()">Imprimer</button>
        </div>
        <div class="doc-container">
          <div>
            <table class="header-table">
              <tr>
                <td class="company-info">
                  <h1>${company.companyName || 'ENTREPRISE IVOIRIENNE'}</h1>
                  <p>RC: ${company.rc || '-'}</p>
                  <p>CC: ${company.cc || '-'}</p>
                </td>
              </tr>
            </table>

            <div class="doc-date">Abidjan, le ${dateStr}</div>
            <div class="doc-title" style="color: #dc2626; border-bottom: 2px solid #dc2626;">Lettre d'Avertissement Disciplinaire</div>

            <div class="doc-body" style="text-indent: 0;">
              <p>À l'attention de Monsieur/Madame <span class="highlight">${emp.nom.toUpperCase()} ${emp.prenoms}</span></p>
              <p>Poste : ${emp.poste} | Matricule : ${emp.matricule}</p>
              
              <br/>
              <p>Monsieur/Madame,</p>
              <p>Faisant suite à la demande d'explication écrite qui vous a été adressée le <span class="highlight">${warningDetails.dateDE || '-'}</span> et à votre réponse écrite datée du <span class="highlight">${warningDetails.dateReponse || '-'}</span>, nous avons le regret de vous notifier par la présente un <span class="highlight">Avertissement</span>.</p>
              
              <p>En effet, les explications que vous avez avancées concernant les manquements constatés, à savoir :</p>
              <div style="background-color: #f8fafc; padding: 15px; margin: 15px 0; border: 1px solid #cbd5e1; font-size: 13px; color: #334155; font-style: italic;">
                ${warningDetails.motif || '-'}
              </div>
              <p>n'ont pas permis d'atténuer la gravité des faits qui vous sont reprochés.</p>

              <p>Nous vous rappelons formellement que ce comportement est incompatible avec les règles de discipline en vigueur au sein de notre entreprise et nuit à sa productivité. Nous espérons un redressement immédiat et définitif de votre part.</p>
              
              <p>Nous vous avertissons qu'à l'avenir, toute nouvelle infraction similaire ou autre manquement nous conduira à prendre des sanctions disciplinaires beaucoup plus rigoureuses, pouvant aller jusqu'au licenciement conformément au Code du Travail ivoirien.</p>
              
              <p>Cet avertissement sera versé à votre dossier individuel de collaborateur.</p>
              
              <p>Veuillez agréer, Monsieur/Madame, l'expression de nos salutations distinguées.</p>
            </div>
          </div>

          <div class="footer-signature" style="margin-top: 40px;">
            <div class="signature-block" style="text-align: left; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; font-size: 10px; color: #64748b;">
              <div style="font-weight: bold; margin-bottom: 20px; text-transform: uppercase;">Accusé de Réception (Salarié)</div>
              <p>Nom complet : ___________________</p>
              <p>Date : _____ / _____ / 2026</p>
              <p>Signature :</p>
            </div>
            <div class="signature-block">
              <div class="signature-title">La Direction Générale</div>
              <div class="signature-line" style="margin-top: 40px;">Responsable des Ressources Humaines</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  openPrintWindow(html);
};
