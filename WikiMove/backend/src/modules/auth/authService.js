const { verifyPassword, signToken, hashPassword } = require('./cryptoUtil');
const { AppError } = require('../../middleware/errorHandler');

class AuthService {
  constructor(db, auditService) {
    this.db = db;
    this.auditService = auditService;
  }

  login(email, password, ipAddress = null) {
    if (!email || !password) {
      throw new AppError(400, 'Email and password are required.');
    }
    const user = this.db
      .prepare('SELECT id, email, password_hash, full_name, role, team_id, is_active FROM users WHERE email = ?')
      .get(email.trim().toLowerCase());

    if (!user || !user.is_active || !verifyPassword(password, user.password_hash)) {
      throw new AppError(401, 'Invalid email or password.');
    }

    const token = signToken({
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      teamId: user.team_id,
    });

    this.auditService.record({
      actor: { id: user.id, email: user.email, role: user.role },
      module: 'AUTH',
      action: 'LOGIN',
      entityType: 'users',
      entityId: user.id,
      ipAddress,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        teamId: user.team_id,
      },
    };
  }

  getProfile(userId) {
    const user = this.db
      .prepare(`
        SELECT u.id, u.email, u.full_name, u.role, u.team_id, u.is_active, t.code AS team_code, t.name AS team_name
        FROM users u
        LEFT JOIN engineering_teams t ON t.id = u.team_id
        WHERE u.id = ?
      `)
      .get(userId);
    if (!user) throw new AppError(404, 'User not found.');
    return user;
  }

  listUsers() {
    return this.db
      .prepare(`
        SELECT u.id, u.email, u.full_name, u.role, u.team_id, u.is_active, t.code AS team_code, t.name AS team_name
        FROM users u
        LEFT JOIN engineering_teams t ON t.id = u.team_id
        ORDER BY u.id ASC
      `)
      .all();
  }

  createUser({ email, password, fullName, role, teamId = null }, actor) {
    if (!email || !password || !fullName || !role) {
      throw new AppError(400, 'email, password, fullName, and role are required.');
    }
    const normalizedEmail = email.trim().toLowerCase();
    const existing = this.db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existing) {
      throw new AppError(409, 'A user with that email already exists.');
    }
    const passwordHash = hashPassword(password);
    const res = this.db
      .prepare(`
        INSERT INTO users (email, password_hash, full_name, role, team_id, is_active)
        VALUES (?, ?, ?, ?, ?, 1)
      `)
      .run(normalizedEmail, passwordHash, fullName.trim(), role, teamId);

    const newId = Number(res.lastInsertRowid);
    this.auditService.record({
      actor,
      module: 'AUTH',
      action: 'CREATE_USER',
      entityType: 'users',
      entityId: newId,
      details: { email: normalizedEmail, role, teamId },
    });
    return this.getProfile(newId);
  }
}

module.exports = { AuthService };
