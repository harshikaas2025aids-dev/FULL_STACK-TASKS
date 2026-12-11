const request = require("supertest");
const app = require("../server.js");
test("GET ALL STUDENTS", async () => {
    const response = await request(app).get("/api/students");
    
    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
})
test("create a new student", async () => {
    const response = await request(app)
        .post("/api/students")
        .send({
            name: "joe",
            email: "joe@gmail.com",
            age: 18
        });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("_id");
    expect(response.body.name).toBe("Joe");
    expect(response.body.email).toBe("joe@gmail.com");
});

