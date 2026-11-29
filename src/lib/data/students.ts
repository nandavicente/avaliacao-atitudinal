//armazenar os dados ficticios dos estudantes
import type { Student } from "../../types/domain";

export const MOCK_STUDENTS = [
     {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789001",
        name: "Ana Clara Silva",
        registration: "20260001",
        birthDate: "2010-03-15T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: true,
        createdAt: "2026-02-10T08:00:00Z",
        updatedAt: "2026-02-10T08:00:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789002",
        name: "Bruno Henrique Silva",
        registration: "20260002",
        birthDate: "2009-07-22T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: true,
        createdAt: "2026-02-10T08:10:00Z",
        updatedAt: "2026-02-10T08:10:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789003",
        name: "Caio Mendes Souza",
        registration: "20260003",
        birthDate: "2010-01-12T00:00:00Z",
        status: "inactive",
        guardianAccessAuthorized: false,
        createdAt: "2026-02-10T08:20:00Z",
        updatedAt: "2026-06-18T14:30:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789004",
        name: "Davi Lucas Oliveira",
        registration: "20260004",
        birthDate: "2009-11-08T00:00:00Z",
        status: "transferred",
        guardianAccessAuthorized: false,
        createdAt: "2026-02-10T08:30:00Z",
        updatedAt: "2026-08-12T10:15:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789005",
        name: "Elisa Rodrigues Santos",
        registration: "20260005",
        birthDate: "2010-05-27T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: true,
        createdAt: "2026-02-10T08:40:00Z",
        updatedAt: "2026-03-05T09:20:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789006",
        name: "Fábio Teixeira Lima",
        registration: "20260006",
        birthDate: "2009-09-14T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: true,
        createdAt: "2026-02-10T08:50:00Z",
        updatedAt: "2026-02-10T08:50:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789007",
        name: "Stefane Martins Costa",
        registration: "20260007",
        birthDate: "2010-04-21T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: true,
        createdAt: "2026-02-10T09:00:00Z",
        updatedAt: "2026-02-10T09:00:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789008",
        name: "João Gabriel Pereira",
        registration: "20260008",
        birthDate: "2009-12-03T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: false,
        createdAt: "2026-02-10T09:10:00Z",
        updatedAt: "2026-04-15T10:30:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789009",
        name: "Alana Ferreira Rocha",
        registration: "20260009",
        birthDate: "2010-06-18T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: true,
        createdAt: "2026-02-10T09:20:00Z",
        updatedAt: "2026-02-10T09:20:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789010",
        name: "Pedro Augusto Ribeiro",
        registration: "20260010",
        birthDate: "2009-08-25T00:00:00Z",
        status: "inactive",
        guardianAccessAuthorized: false,
        createdAt: "2026-02-10T09:30:00Z",
        updatedAt: "2026-07-20T14:00:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789011",
        name: "Mariana Lopes Almeida",
        registration: "20260011",
        birthDate: "2010-02-11T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: true,
        createdAt: "2026-02-10T09:40:00Z",
        updatedAt: "2026-02-10T09:40:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789012",
        name: "Lucas Vieira Gomes",
        registration: "20260012",
        birthDate: "2009-10-17T00:00:00Z",
        status: "transferred",
        guardianAccessAuthorized: false,
        createdAt: "2026-02-10T09:50:00Z",
        updatedAt: "2026-09-03T11:00:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789013",
        name: "Isabela Mendes Carvalho",
        registration: "20260013",
        birthDate: "2010-07-09T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: true,
        createdAt: "2026-02-10T10:00:00Z",
        updatedAt: "2026-02-10T10:00:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789014",
        name: "Gabriel Santos Oliveira",
        registration: "20260014",
        birthDate: "2009-05-30T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: false,
        createdAt: "2026-02-10T10:10:00Z",
        updatedAt: "2026-05-12T08:45:00Z"
    },
    {
        id: "a3b8c1d2-4e5f-4a67-8b90-123456789015",
        name: "Beatriz Alves Fernandes",
        registration: "20260015",
        birthDate: "2010-01-26T00:00:00Z",
        status: "active",
        guardianAccessAuthorized: true,
        createdAt: "2026-02-10T10:20:00Z",
        updatedAt: "2026-02-10T10:20:00Z"
    }
] as const satisfies readonly Student[];//mantem os dados e verifica compatibilidade