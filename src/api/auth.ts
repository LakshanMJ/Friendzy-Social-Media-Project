const BASE_URL = "http://localhost:4000";

export const register = async (userData: any) => {
  const res = await fetch(`${BASE_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  if (!res.ok) throw new Error("Failed to register");

  return res.json();
};

export const login = async (email, password) => {
  const res = await fetch(
    `http://localhost:4000/users?email=${email}`
  );

  const users = await res.json();

  if (!users.length) {
    throw new Error("User not found");
  }

  const user = users[0];

  if (user.password !== password) {
    throw new Error("Invalid password");
  }

  return {
    token: "mock-jwt-token",
    user: {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      photo: user.photo
    }
  };
};
