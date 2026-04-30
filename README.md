# Project Setup Guide

This guide provides step-by-step instructions on how to set up and run this project locally on your PC.

## Prerequisites

Before you begin, ensure you have the following installed on your machine:

1. **[Git](https://git-scm.com/downloads)** (to clone the repository)
2. **[PHP](https://windows.php.net/download/)** (version 8.2 or newer)
3. **[Composer](https://getcomposer.org/download/)** (PHP package manager)
4. **[Node.js & npm](https://nodejs.org/)** (Frontend package manager)

---

## Setup Instructions

### 1. Clone the repository

Open a terminal (or Command Prompt / PowerShell) and run:

```bash
git clone <YOUR_GITHUB_REPO_URL_HERE>
cd <NAME_OF_THE_FOLDER>
```
*(Note: Replace `<YOUR_GITHUB_REPO_URL_HERE>` with the actual link to your GitHub project).*

### 2. Install PHP Dependencies

```bash
composer install
```

### 3. Install Frontend Dependencies

```bash
npm install
```

### 4. Set up the Environment File

Copy the example environment file to create a `.env` file.

* On Windows (Command Prompt): `copy .env.example .env`
* On Mac/Linux/Git Bash: `cp .env.example .env`

### 5. Generate the Application Key

```bash
php artisan key:generate
```

### 6. Create the Database and Run Migrations

Since the project defaults to SQLite, you just need to run the database migrations. It will automatically ask to create the SQLite file if it doesn't exist.

```bash
php artisan migrate
```
*(If it asks "Would you like to create it?", type `yes` or hit Enter).*

### 7. Start the Development Servers

You will need to run **two** separate commands to start both the backend and frontend servers. Open two separate terminal windows or tabs:

**Terminal 1 (Backend):**
```bash
php artisan serve
```

**Terminal 2 (Frontend):**
```bash
npm run dev
```

Now, you can open your web browser and navigate to `http://localhost:8000` to see and use the application!
