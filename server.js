const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database('./diario.db', (err) => {
    if (err) {
        console.error('Erro ao abrir o banco de dados:', err.message);
    } else {
        console.log('Conectado ao banco de dados SQLite.');
        
        // Tabela de Serviços já feitos
        db.run(`CREATE TABLE IF NOT EXISTS servicos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            obra TEXT,
            data_servico TEXT,
            telefone TEXT,
            tarefa TEXT,
            valor REAL,
            data TEXT DEFAULT (datetime('now', 'localtime'))
        )`);

        // NOVA TABELA: Trabalhos Agendados (Futuros)
        db.run(`CREATE TABLE IF NOT EXISTS agendamentos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            cliente TEXT,
            data_agendada TEXT,
            telefone TEXT,
            servico_planejado TEXT
        )`);
    }
});

// Rota de login do Administrador (Senha: admin123)
app.post('/api/admin/login', (req, res) => {
    const { senha } = req.body;
    if (senha === 'admin123') {
        res.json({ success: true, token: "autorizado_admin_diario" });
    } else {
        res.status(401).json({ success: false, message: "Senha incorreta!" });
    }
});

// --- ROTAS DO DIÁRIO (SERVIÇOS FEITOS) ---
app.post('/api/servicos', (req, res) => {
    const { obra, data_servico, telefone, tarefa, valor } = req.body;
    const sql = `INSERT INTO servicos (obra, data_servico, telefone, tarefa, valor) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [obra, data_servico, telefone, tarefa, valor], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID, success: true });
    });
});

app.get('/api/servicos', (req, res) => {
    const sql = `SELECT * FROM servicos ORDER BY id DESC`;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json(rows);
    });
});

app.delete('/api/servicos/:id', (req, res) => {
    const { id } = req.params;
    const sql = `DELETE FROM servicos WHERE id = ?`;
    db.run(sql, id, function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ success: true });
    });
});

// --- ROTAS DE AGENDAMENTOS (SOMENTE ADMIN) ---
app.post('/api/agendamentos', (req, res) => {
    const { cliente, data_agendada, telefone, servico_planejado } = req.body;
    const sql = `INSERT INTO agendamentos (cliente, data_agendada, telefone, servico_planejado) VALUES (?, ?, ?, ?)`;
    db.run(sql, [cliente, data_agendada, telefone, servico_planejado], function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ id: this.lastID, success: true });
    });
});

app.get('/api/agendamentos', (req, res) => {
    const sql = `SELECT * FROM agendamentos ORDER BY data_agendada ASC`;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json(rows);
    });
});

app.delete('/api/agendamentos/:id', (req, res) => {
    const { id } = req.params;
    const sql = `DELETE FROM agendamentos WHERE id = ?`;
    db.run(sql, id, function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ success: true });
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando com sucesso em http://localhost:${PORT}`);
});


