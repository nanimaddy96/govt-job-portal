import { useEffect, useState } from "react";

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/contact")
      .then(res => res.json())
      .then(data => setMessages(data));
  }, []);

  return (
    <div className="container py-10">
      <h1 className="text-xl font-bold mb-6">Contact Messages</h1>

      {messages.map((msg) => (
        <div key={msg.id} className="border p-4 rounded mb-4">
          <p><strong>Name:</strong> {msg.name}</p>
          <p><strong>Email:</strong> {msg.email}</p>
          <p><strong>Message:</strong> {msg.message}</p>
        </div>
      ))}
    </div>
  );
}