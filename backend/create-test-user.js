async function createUser() {
  try {
    const res = await fetch('http://localhost:3001/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: "Bruno Personal",
        email: "admin@fitpro.com",
        password: "123",
        type: "PERSONAL"
      })
    });
    const data = await res.json();
    console.log('User created:', data);
  } catch (err) {
    console.error('Error:', err.message);
  }
}

createUser();
