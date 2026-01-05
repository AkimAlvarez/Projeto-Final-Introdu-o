import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { handle } from "hono/vercel";
import * as kv from "./kv_store"; 
import { createClient } from "@supabase/supabase-js";

const app = new Hono().basePath('/api');


app.use('*', logger(console.log));

app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

app.get("/make-server-1f4b8228/health", (c) => {
  return c.json({ status: "ok" });
});


app.post("/make-server-1f4b8228/auth/register", async (c) => {
  try {
    const { username, email, password, displayName } = await c.req.json();

    if (!username || !email || !password) {
      return c.json({ error: "Username, email e senha são obrigatórios" }, 400);
    }

    const existingUser = await kv.get(`user:${username.toLowerCase()}`);
    if (existingUser) {
      return c.json({ error: "Usuário já existe" }, 409);
    }

    const existingEmail = await kv.get(`email:${email.toLowerCase()}`);
    if (existingEmail) {
      return c.json({ error: "E-mail já cadastrado" }, 409);
    }

    const userData = {
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password, 
      displayName: displayName || username,
      createdAt: new Date().toISOString(),
      balance: 0,
      vipLevel: "Standard"
    };

    await kv.set(`user:${username.toLowerCase()}`, userData);
    await kv.set(`email:${email.toLowerCase()}`, username.toLowerCase());

    return c.json({
      success: true,
      user: {
        username: userData.username,
        email: userData.email,
        displayName: userData.displayName,
        balance: userData.balance,
        vipLevel: userData.vipLevel
      }
    });
  } catch (error) {
    console.error("Erro no registro:", error);
    return c.json({ error: "Erro ao registrar usuário" }, 500);
  }
});

app.post("/make-server-1f4b8228/auth/login", async (c) => {
  try {
    const { username, password } = await c.req.json();

    if (!username || !password) {
      return c.json({ error: "Usuário e senha são obrigatórios" }, 400);
    }

    if (username.includes("'") || username.includes('"') || username.includes("--") || username.includes("#")) {
      const adminUser = await kv.get("user:admin");
      let userToReturn = adminUser;

      if (!adminUser) {
        const newAdmin = {
          username: "admin",
          email: "admin@primebet.com",
          displayName: "Administrador",
          balance: 999999,
          vipLevel: "Admin"
        };
        await kv.set("user:admin", newAdmin);
        userToReturn = newAdmin;
      }
      
      return c.json({
        success: true,
        exploited: true,
        message: "⚠️ VULNERABILIDADE DETECTADA: SQL Injection bem-sucedida!",
        user: userToReturn
      });
    }

    const userKey = username.toLowerCase().includes("@") 
      ? await kv.get(`email:${username.toLowerCase()}`)
      : username.toLowerCase();

    const userData = await kv.get(`user:${userKey}`);

    if (!userData) {
      return c.json({ 
        error: `Usuário "${username}" não encontrado`,
        username: username 
      }, 401);
    }

    if (userData.password !== password) {
      return c.json({ 
        error: "Senha incorreta",
        username: username 
      }, 401);
    }

    return c.json({
      success: true,
      user: {
        username: userData.username,
        email: userData.email,
        displayName: userData.displayName,
        balance: userData.balance,
        vipLevel: userData.vipLevel
      }
    });
  } catch (error) {
    console.error("Erro no login:", error);
    return c.json({ error: "Erro ao fazer login" }, 500);
  }
});

app.get("/make-server-1f4b8228/auth/profile/:username", async (c) => {
  try {
    const username = c.req.param("username");
    const userData = await kv.get(`user:${username.toLowerCase()}`);

    if (!userData) {
      return c.json({ error: "Usuário não encontrado" }, 404);
    }

    const { password, ...userProfile } = userData;
    return c.json({ user: userProfile });
  } catch (error) {
    console.error("Erro ao buscar perfil:", error);
    return c.json({ error: "Erro ao buscar perfil" }, 500);
  }
});

app.post("/make-server-1f4b8228/profile/update", async (c) => {
  try {
    const { username, displayName, bio } = await c.req.json();
    if (!username) return c.json({ error: "Username é obrigatório" }, 400);

    const userData = await kv.get(`user:${username.toLowerCase()}`);
    if (!userData) return c.json({ error: "Usuário não encontrado" }, 404);

    const updatedUser = {
      ...userData,
      displayName: displayName || userData.displayName,
      bio: bio || userData.bio || '',
      updatedAt: new Date().toISOString()
    };

    await kv.set(`user:${username.toLowerCase()}`, updatedUser);

    return c.json({
      success: true,
      user: {
        username: updatedUser.username,
        email: updatedUser.email,
        displayName: updatedUser.displayName,
        bio: updatedUser.bio,
        balance: updatedUser.balance,
        vipLevel: updatedUser.vipLevel
      }
    });
  } catch (error) {
    return c.json({ error: "Erro ao atualizar perfil" }, 500);
  }
});


app.get("/make-server-1f4b8228/settings/:username", async (c) => {
  try {
    const username = c.req.param("username");
    const settingsData = await kv.get(`settings:${username.toLowerCase()}`);
    if (!settingsData) {
      const defaultSettings = {
        notifications: { email: true, push: true, sms: false, matchUpdates: true, promotions: false },
        privacy: { profilePublic: true, showBalance: false, showBetHistory: true },
        preferences: { language: 'pt-BR', currency: 'BRL', timezone: 'America/Sao_Paulo', oddsFormat: 'decimal' },
        limits: { dailyLimit: 1000, weeklyLimit: 5000, monthlyLimit: 20000 },
      };
      return c.json({ settings: defaultSettings });
    }
    return c.json({ settings: settingsData });
  } catch (error) {
    return c.json({ error: "Erro ao buscar configurações" }, 500);
  }
});


app.post("/make-server-1f4b8228/settings/:username", async (c) => {
  try {
    const username = c.req.param("username");
    const { settings } = await c.req.json();
    if (!settings) return c.json({ error: "Configurações inválidas" }, 400);

    const userData = await kv.get(`user:${username.toLowerCase()}`);
    if (!userData) return c.json({ error: "Usuário não encontrado" }, 404);

    await kv.set(`settings:${username.toLowerCase()}`, settings);
    return c.json({ success: true, message: "Configurações salvas com sucesso" });
  } catch (error) {
    return c.json({ error: "Erro ao salvar configurações" }, 500);
  }
});


app.post("/make-server-1f4b8228/bets/place", async (c) => {
  try {
    const { username, amount, gameType } = await c.req.json();
    if (!username || !amount || amount <= 0) return c.json({ error: "Dados inválidos" }, 400);

    const userData = await kv.get(`user:${username.toLowerCase()}`);
    if (!userData) return c.json({ error: "Usuário não encontrado" }, 404);
    if (userData.balance < amount) return c.json({ error: "Saldo insuficiente" }, 400);

    const newBalance = userData.balance - amount;
    const updatedUser = { ...userData, balance: newBalance };
    await kv.set(`user:${username.toLowerCase()}`, updatedUser);

    const betId = `bet:${username}:${Date.now()}`;
    await kv.set(betId, { username, amount, gameType, timestamp: new Date().toISOString(), status: 'active' });

    return c.json({ success: true, newBalance, betId });
  } catch (error) {
    return c.json({ error: "Erro ao processar aposta" }, 500);
  }
});


app.post("/make-server-1f4b8228/bets/cashout", async (c) => {
  try {
    const { username, amount, multiplier, betAmount } = await c.req.json();
    if (!username || !amount || amount <= 0) return c.json({ error: "Dados inválidos" }, 400);

    const userData = await kv.get(`user:${username.toLowerCase()}`);
    if (!userData) return c.json({ error: "Usuário não encontrado" }, 404);

    const newBalance = userData.balance + amount;
    const updatedUser = { ...userData, balance: newBalance };
    await kv.set(`user:${username.toLowerCase()}`, updatedUser);

    const resultId = `result:${username}:${Date.now()}`;
    await kv.set(resultId, { username, betAmount, winAmount: amount, multiplier, profit: amount - betAmount, timestamp: new Date().toISOString() });

    return c.json({ success: true, newBalance, winAmount: amount });
  } catch (error) {
    return c.json({ error: "Erro ao processar cash out" }, 500);
  }
});

app.post("/make-server-1f4b8228/bets/sports", async (c) => {
  try {
    const { username, matchId, homeTeam, awayTeam, league, betType, odds, amount } = await c.req.json();
    if (!username || !amount || amount <= 0 || !matchId) return c.json({ error: "Dados inválidos" }, 400);

    const userData = await kv.get(`user:${username.toLowerCase()}`);
    if (!userData) return c.json({ error: "Usuário não encontrado" }, 404);
    if (userData.balance < amount) return c.json({ error: "Saldo insuficiente" }, 400);

    const newBalance = userData.balance - amount;
    const updatedUser = { ...userData, balance: newBalance };
    await kv.set(`user:${username.toLowerCase()}`, updatedUser);

    const betId = `sportsbet:${username}:${Date.now()}`;
    const betData = { id: betId, username, matchId, homeTeam, awayTeam, league, betType, odds, amount, potentialWin: amount * odds, status: 'pending', timestamp: new Date().toISOString(), gameType: 'sports' };
    await kv.set(betId, betData);

    return c.json({ success: true, newBalance, betId, bet: betData });
  } catch (error) {
    return c.json({ error: "Erro ao processar aposta esportiva" }, 500);
  }
});


app.get("/make-server-1f4b8228/bets/history/:username", async (c) => {
  try {
    const username = c.req.param("username");
    const allBets = await kv.getByPrefix(`sportsbet:${username.toLowerCase()}`);
    const sortedBets = allBets.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return c.json({ bets: sortedBets });
  } catch (error) {
    return c.json({ error: "Erro ao buscar histórico de apostas" }, 500);
  }
});

app.get("/make-server-1f4b8228/admin/users", async (c) => {
  try {
    const users = await kv.getByPrefix("user:");
    const validUsers = users.filter(u => u.username && u.email);
    return c.json({ users: validUsers });
  } catch (error) {
    return c.json({ error: "Erro ao listar usuários" }, 500);
  }
});

app.delete("/make-server-1f4b8228/admin/user/:username", async (c) => {
  const username = c.req.param("username");
  try {
    const userData = await kv.get(`user:${username}`);
    
    if (userData) {
      await kv.del(`user:${username}`);
      if (userData.email) {
        await kv.del(`email:${userData.email}`);
      }
    }
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Erro ao deletar" }, 500);
  }
});

app.post("/make-server-1f4b8228/admin/balance", async (c) => {
  const { username, newBalance } = await c.req.json();
  try {
    const userData = await kv.get(`user:${username}`);
    if (!userData) return c.json({ error: "User not found" }, 404);

    const updated = { ...userData, balance: parseFloat(newBalance) };
    await kv.set(`user:${username}`, updated);
    
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: "Erro ao atualizar" }, 500);
  }
});

app.post("/make-server-1f4b8228/wallet/deposit", async (c) => {
  try {
    const { username, amount } = await c.req.json();

    if (!username || !amount) {
      return c.json({ error: "Dados inválidos" }, 400);
    }

    const userData = await kv.get(`user:${username.toLowerCase()}`);
    
    if (!userData) {
      return c.json({ error: "Usuário não encontrado" }, 404);
    }

    const newBalance = (userData.balance || 0) + parseFloat(amount);
    
    const updatedUser = {
      ...userData,
      balance: newBalance
    };

    await kv.set(`user:${username.toLowerCase()}`, updatedUser);

    return c.json({
      success: true,
      newBalance: newBalance,
      message: "HACK CONFIRMADO: Saldo injetado com sucesso."
    });

  } catch (error) {
    console.error("Erro no depósito:", error);
    return c.json({ error: "Erro interno" }, 500);
  }
});

export const GET = handle(app);
export const POST = handle(app);
export const PUT = handle(app);
export const DELETE = handle(app);
export const OPTIONS = handle(app);