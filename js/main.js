
        // Classe pour gérer les inscriptions avec des Promises
        class InscriptionManager {
            constructor() {
                this.inscriptions = [];
            }

            // Méthode qui retourne une Promise d'instance pour valider les données
            validerDonnees(data) {
                return new Promise((resolve, reject) => {
                    setTimeout(() => {
                        const errors = {};

                        // Validation du nom
                        if (!data.nom || data.nom.trim().length < 2) {
                            errors.nom = "Le nom doit contenir au moins 2 caractères";
                        }

                        // Validation du prénom
                        if (!data.prenom || data.prenom.trim().length < 2) {
                            errors.prenom = "Le prénom doit contenir au moins 2 caractères";
                        }

                        // Validation de l'email
                        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                        if (!data.email || !emailRegex.test(data.email)) {
                            errors.email = "L'email n'est pas valide";
                        }

                        // Validation du téléphone
                        const telRegex = /^[\d\s\+\-\(\)]{10,}$/;
                        if (!data.telephone || !telRegex.test(data.telephone)) {
                            errors.telephone = "Le numéro de téléphone n'est pas valide";
                        }

                        if (Object.keys(errors).length > 0) {
                            reject(errors);
                        } else {
                            resolve(data);
                        }
                    }, 500); // Simulation d'une validation asynchrone
                });
            }

            // Méthode qui retourne une Promise d'instance pour enregistrer l'inscription
            enregistrerInscription(data) {
                return new Promise((resolve, reject) => {
                    setTimeout(() => {
                        // Vérifier si l'email existe déjà
                        const emailExiste = this.inscriptions.some(
                            inscription => inscription.email === data.email
                        );

                        if (emailExiste) {
                            reject(new Error("Cet email est déjà enregistré"));
                        } else {
                            const inscription = {
                                id: Date.now(),
                                ...data,
                                dateInscription: new Date().toLocaleString('fr-FR')
                            };
                            this.inscriptions.push(inscription);
                            resolve(inscription);
                        }
                    }, 1000); // Simulation d'un enregistrement en base de données
                });
            }

            // Méthode qui retourne une Promise d'instance pour récupérer toutes les inscriptions
            getInscriptions() {
                return new Promise((resolve) => {
                    setTimeout(() => {
                        resolve([...this.inscriptions]);
                    }, 300);
                });
            }

            // Utilisation de Promise.all (méthode static) pour valider plusieurs champs simultanément
            validerChampsMultiples(data) {
                const validations = [
                    this.validerNom(data.nom),
                    this.validerEmail(data.email),
                    this.validerTelephone(data.telephone)
                ];

                return Promise.all(validations)
                    .then(results => ({
                        nom: results[0],
                        email: results[1],
                        telephone: results[2]
                    }));
            }

            // Promises individuelles pour chaque champ
            validerNom(nom) {
                return new Promise((resolve, reject) => {
                    setTimeout(() => {
                        if (nom && nom.trim().length >= 2) {
                            resolve(nom);
                        } else {
                            reject("Nom invalide");
                        }
                    }, 100);
                });
            }

            validerEmail(email) {
                return new Promise((resolve, reject) => {
                    setTimeout(() => {
                        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                        if (email && emailRegex.test(email)) {
                            resolve(email);
                        } else {
                            reject("Email invalide");
                        }
                    }, 100);
                });
            }

            validerTelephone(telephone) {
                return new Promise((resolve, reject) => {
                    setTimeout(() => {
                        const telRegex = /^[\d\s\+\-\(\)]{10,}$/;
                        if (telephone && telRegex.test(telephone)) {
                            resolve(telephone);
                        } else {
                            reject("Téléphone invalide");
                        }
                    }, 100);
                });
            }
        }

        // Utilisation de Promise.race (méthode static) pour timeout
        class PromiseUtils {
            static avecTimeout(promise, delai) {
                const timeout = new Promise((_, reject) => {
                    setTimeout(() => reject(new Error("Timeout dépassé")), delai);
                });

                return Promise.race([promise, timeout]);
            }

            // Utilisation de Promise.resolve (méthode static)
            static reponseImmediateSiCache(data) {
                if (data) {
                    return Promise.resolve(data);
                }
                return new Promise((resolve) => {
                    setTimeout(() => resolve("Données chargées"), 1000);
                });
            }

            // Utilisation de Promise.reject (méthode static)
            static verifierCondition(condition) {
                if (condition) {
                    return Promise.resolve("Condition validée");
                }
                return Promise.reject(new Error("Condition non remplie"));
            }
        }

        // Initialisation
        const manager = new InscriptionManager();
        const form = document.getElementById('inscriptionForm');
        const loading = document.getElementById('loading');
        const alert = document.getElementById('alert');
        const inscriptionsContainer = document.getElementById('inscriptionsContainer');

        // Fonction pour afficher les alertes
        function afficherAlert(message, type) {
            alert.textContent = message;
            alert.className = `alert alert-${type}`;
            alert.style.display = 'block';

            setTimeout(() => {
                alert.style.display = 'none';
            }, 5000);
        }

        // Fonction pour afficher les erreurs de validation
        function afficherErreurs(errors) {
            // Réinitialiser toutes les erreurs
            document.querySelectorAll('.error-message').forEach(el => {
                el.style.display = 'none';
            });
            document.querySelectorAll('input, select, textarea').forEach(el => {
                el.classList.remove('error');
            });

            // Afficher les nouvelles erreurs
            Object.keys(errors).forEach(field => {
                const input = document.getElementById(field);
                const errorMsg = document.getElementById(`${field}Error`);
                
                if (input) {
                    input.classList.add('error');
                }
                
                if (errorMsg) {
                    errorMsg.textContent = errors[field];
                    errorMsg.style.display = 'block';
                }
            });
        }

        // Fonction pour afficher les inscriptions
        function afficherInscriptions() {
            manager.getInscriptions()
                .then(inscriptions => {
                    inscriptionsContainer.innerHTML = '';
                    
                    if (inscriptions.length === 0) {
                        inscriptionsContainer.innerHTML = '<p style="color: #999;">Aucune inscription pour le moment</p>';
                        return;
                    }

                    inscriptions.forEach(inscription => {
                        const div = document.createElement('div');
                        div.className = 'inscription-item';
                        div.innerHTML = `
                            <p><strong>Nom:</strong> ${inscription.nom} ${inscription.prenom}</p>
                            <p><strong>Email:</strong> ${inscription.email}</p>
                            <p><strong>Téléphone:</strong> ${inscription.telephone}</p>
                            ${inscription.adresse ? `<p><strong>Adresse:</strong> ${inscription.adresse}</p>` : ''}
                            ${inscription.ville ? `<p><strong>Ville:</strong> ${inscription.ville} ${inscription.codePostal || ''}</p>` : ''}
                            ${inscription.pays ? `<p><strong>Pays:</strong> ${inscription.pays}</p>` : ''}
                            <p style="color: #999; font-size: 12px; margin-top: 10px;">📅 ${inscription.dateInscription}</p>
                        `;
                        inscriptionsContainer.appendChild(div);
                    });
                })
                .catch(error => {
                    console.error('Erreur lors du chargement des inscriptions:', error);
                });
        }

        // Gestionnaire de soumission du formulaire
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Récupérer les données du formulaire
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            // Afficher le loading
            loading.style.display = 'block';
            form.style.display = 'none';

            // Chaîne de Promises avec then() et catch() (méthodes d'instance)
            manager.validerDonnees(data)
                .then(donneesValides => {
                    console.log('✅ Données validées:', donneesValides);
                    // Retourne une nouvelle Promise
                    return manager.enregistrerInscription(donneesValides);
                })
                .then(inscription => {
                    console.log('✅ Inscription enregistrée:', inscription);
                    afficherAlert('Inscription réussie ! Bienvenue ' + inscription.prenom + ' !', 'success');
                    form.reset();
                    return afficherInscriptions();
                })
                .catch(error => {
                    console.error('❌ Erreur:', error);
                    
                    if (typeof error === 'object' && !error.message) {
                        // Erreurs de validation
                        afficherErreurs(error);
                        afficherAlert('Veuillez corriger les erreurs dans le formulaire', 'error');
                    } else {
                        // Autres erreurs
                        afficherAlert(error.message || 'Une erreur est survenue', 'error');
                    }
                })
                .finally(() => {
                    // Méthode d'instance finally() - s'exécute toujours
                    loading.style.display = 'none';
                    form.style.display = 'block';
                });
        });

        // Exemple d'utilisation de Promise.all (méthode static)
        console.log('=== Démonstration Promise.all ===');
        Promise.all([
            Promise.resolve('Tâche 1 terminée'),
            Promise.resolve('Tâche 2 terminée'),
            Promise.resolve('Tâche 3 terminée'),
            Promise.resolve('Tâche 3 terminée'),
            Promise.resolve('Tâche 4 terminée'),
            Promise.resolve('Tâche 5 terminée');
         
        ]).then(results => {
            console.log('Toutes les tâches sont terminées:', results);
        });

        // Exemple d'utilisation de Promise.race (méthode static)
        console.log('=== Démonstration Promise.race ===');
        Promise.race([
            new Promise(resolve => setTimeout(() => resolve('Rapide'), 100)),
            new Promise(resolve => setTimeout(() => resolve('Lent'), 1000)),
            
        ]).then(result => {
            console.log('Premier résultat:', result);
        });

        // Charger les inscriptions au démarrage
        afficherInscriptions();


        //AFFICHER TOUT LES LISTES