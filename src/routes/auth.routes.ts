import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { Router } from "express";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../lib/prisma";

const router = Router();

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error("JWT_SECRET não configurado no .env");
}

if (!googleClientId) {
  throw new Error("GOOGLE_CLIENT_ID não configurado no .env");
}

const googleClient = new OAuth2Client(googleClientId);

const dadosPublicos = {
  id: true,
  nome: true,
  email: true,
};

// Gerar token JWT
function gerarToken(usuarioId: number) {
  return jwt.sign(
    { usuarioId },
    jwtSecret!,
    { expiresIn: "2h" }
  );
}

// CADASTRO COM E-MAIL E SENHA
router.post("/register", async (request, response) => {
  try {
    const { nome, email, senha } = request.body;

    if (
      typeof nome !== "string" ||
      typeof email !== "string" ||
      typeof senha !== "string" ||
      !nome.trim() ||
      !email.trim() ||
      !senha
    ) {
      return response.status(400).json({
        erro: "Preencha todos os campos obrigatórios.",
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
      return response.status(400).json({
        erro: "Informe um e-mail válido.",
      });
    }

    if (senha.length < 8) {
      return response.status(400).json({
        erro: "A senha deve possuir pelo menos 8 caracteres.",
      });
    }

    if (Buffer.byteLength(senha, "utf8") > 72) {
      return response.status(400).json({
        erro: "A senha excede o tamanho máximo permitido.",
      });
    }

    const usuarioExistente = await prisma.usuario.findFirst({
      where: {
        email: {
          equals: emailNormalizado,
          mode: "insensitive",
        },
      },
      select: { id: true },
    });

    if (usuarioExistente) {
      return response.status(409).json({
        erro: "Este e-mail já está cadastrado.",
      });
    }

    // Gerar hash da senha com BCrypt
    const senhaCriptografada = await bcrypt.hash(senha, 12);

    const usuario = await prisma.usuario.create({
      data: {
        nome: nome.trim(),
        email: emailNormalizado,
        senha: senhaCriptografada,
      },
      select: dadosPublicos,
    });

    const token = gerarToken(usuario.id);

    return response.status(201).json({
      mensagem: "Usuário cadastrado com sucesso.",
      token,
      usuario,
    });

  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return response.status(409).json({
        erro: "Este e-mail já está cadastrado.",
      });
    }

    console.error("Falha no cadastro de usuário.");

    return response.status(500).json({
      erro: "Não foi possível realizar o cadastro.",
    });
  }
});

// LOGIN COM E-MAIL E SENHA
router.post("/login", async (request, response) => {
  try {
    const { email, senha } = request.body;

    if (
      typeof email !== "string" ||
      typeof senha !== "string" ||
      !email.trim() ||
      !senha
    ) {
      return response.status(400).json({
        erro: "Informe o e-mail e a senha.",
      });
    }

    if (Buffer.byteLength(senha, "utf8") > 72) {
      return response.status(401).json({
        erro: "E-mail ou senha inválidos.",
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    const usuario = await prisma.usuario.findFirst({
      where: {
        email: {
          equals: emailNormalizado,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        nome: true,
        email: true,
        senha: true,
      },
    });

    if (!usuario || !usuario.senha) {
      return response.status(401).json({
        erro: "E-mail ou senha inválidos.",
      });
    }

    // Comparar a senha informada com o hash
    const senhaValida = await bcrypt.compare(
      senha,
      usuario.senha
    );

    if (!senhaValida) {
      return response.status(401).json({
        erro: "E-mail ou senha inválidos.",
      });
    }

    const token = gerarToken(usuario.id);

    return response.status(200).json({
      mensagem: "Autenticação realizada com sucesso.",
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      },
    });

  } catch {
    console.error("Falha no login tradicional.");

    return response.status(500).json({
      erro: "Não foi possível realizar o login.",
    });
  }
});

// LOGIN COM GOOGLE
router.post("/google", async (request, response) => {
  try {
    const { credential } = request.body;

    if (typeof credential !== "string" || !credential) {
      return response.status(400).json({
        erro: "Token do Google não informado.",
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });

    const payload = ticket.getPayload();

    if (
      !payload?.sub ||
      !payload.email ||
      !payload.email_verified
    ) {
      return response.status(401).json({
        erro: "Conta Google não verificada.",
      });
    }

    const emailNormalizado =
      payload.email.trim().toLowerCase();

    const contaExistente = await prisma.usuario.findFirst({
      where: {
        email: {
          equals: emailNormalizado,
          mode: "insensitive",
        },
      },
      select: {
        googleId: true,
      },
    });

    if (
      contaExistente &&
      contaExistente.googleId !== payload.sub
    ) {
      return response.status(409).json({
        erro: "Este e-mail já está vinculado a outra conta.",
      });
    }

    const usuario = await prisma.usuario.upsert({
      where: {
        googleId: payload.sub,
      },
      update: {
        nome: payload.name || emailNormalizado,
        email: emailNormalizado,
      },
      create: {
        googleId: payload.sub,
        nome: payload.name || emailNormalizado,
        email: emailNormalizado,
      },
      select: dadosPublicos,
    });

    const token = gerarToken(usuario.id);

    return response.status(200).json({
      mensagem: "Autenticação realizada com sucesso.",
      token,
      usuario,
    });

  } catch {
    console.error("Falha na autenticação Google.");

    return response.status(401).json({
      erro: "Não foi possível autenticar com Google.",
    });
  }
});

export default router;