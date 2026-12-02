import { Elysia, t } from "elysia";
import { db } from "./db";
import { posts, users } from "./db/schema";

const app = new Elysia()
    .get("/", () => "Hello Elysia")
    .get("/users", async () => await db.select().from(users))

    .post(
        "/users",
        async ({ body, status }) => {
            try {
                const [created] = await db
                    .insert(users)
                    .values({
                        name: body.name,
                        email: body.email,
                        age: body.age ?? 0,
                    })
                    .returning();
                return status(201, created);
            } catch (e: any) {
                // 23505 = unique violation (email ซ้ำ)
                if (e.code === "23505")
                    return status(409, { message: "Email already exists" });
                throw e;
            }
        },
        {
            body: t.Object({
                name: t.String({ minLength: 1, maxLength: 100 }),
                email: t.String({ format: "email" }),
                age: t.Optional(t.Number()),
            }),
        },
    )
    .post(
        "/posts",
        async ({ body, status }) => {
            try {
                const [created] = await db
                    .insert(posts)
                    .values({
                        title: body.title,
                        content: body.content || null,
                        userId: body.userId
                    })  
                    .returning();
                return status(201, created);
            } catch (e: any) {
                // 23505 = unique violation (email ซ้ำ)
                if (e.code === "23505")
                    return status(409, { message: "Email already exists" });
                throw e;
            }
        },
        {
            body: t.Object({
                title: t.String({ minLength: 1, maxLength: 100 }),
                content: t.Optional(t.String()),
                userId: t.Number()
            }),
        },
    )
    .listen(3000);
