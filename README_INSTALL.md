# 📻 RadioChaabi - Guide d'installation locale

Ce projet utilise **React (TanStack Start)** pour le frontend et **Convex** pour le backend.

## 📋 Prérequis
- **Node.js** (v18 ou plus récent)

## 🚀 Installation sur votre PC

1.  **Téléchargement** : Téléchargez le projet en cliquant sur l'icône de téléchargement (ZIP) dans l'interface cto.new.
2.  **Extraction** : Extrayez le fichier ZIP dans un dossier sur votre bureau.
3.  **Terminal** : Ouvrez un terminal dans ce dossier.
4.  **Installation** :
    ```bash
    npm install
    ```
5.  **Lancement du projet** :
    ```bash
    npm run dev
    ```

## ⚠️ Notes importantes pour le premier lancement
Lors du premier `npm run dev`, le système va vous demander de configurer un compte **Convex** (c'est gratuit).
- Suivez les instructions dans le terminal pour vous connecter (via GitHub par exemple).
- Le serveur créera automatiquement votre base de données en ligne.

## 🗄️ Importer vos données MySQL
Une fois le projet lancé localement :
1.  Allez sur `http://localhost:3000/import-data`.
2.  Collez vos blocs `INSERT INTO` de votre fichier SQL.

## 🛠️ Administration (CRUD)
Accédez à `http://localhost:3000/admin` pour gérer vos données.

## 📁 Structure du projet
- `src/routes/` : Les pages du site (Accueil, Artistes, Admin).
- `convex/` : La logique de la base de données et les scripts d'importation.
- `convex/schema.ts` : La définition de vos tables.
