# 🛡️ OutPassify – Smart Campus Gate Management

<div align="center">
</div>

> **Your ultimate MERN-stack solution for digitizing outpass requests, streamlining approvals, and verifying gate movements with secure QR codes.**

<p align="center">
  <em>Modern & Responsive · MERN Stack · Vite + React Powered</em>
</p>

---

## ✨ Features

| Category            | Highlights                                                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Pass Requests**   | 📝 Request **Local, Home Leave, or Emergency** passes  ·  ⏱️ Set custom leave/return times                                       |
| **Gate Security**   | 🛡️ **QR Code Verification** instantly scans students at the gate · ⚡ Tracks exact **IN/OUT** times securely                           |
| **Admin Controls**  | 👥 **Pending Approvals** dashboard · 🛑 **Defaulters List** for late students · 📊 Full **Movement Register** with CSV exports      |
| **Guest Access**    | 🤝 **Guest Passes** – invite visitors, define relation, and allow seamless gate entry                                                     |
| **User Experience** | ✨ **Beautiful Modern UI** · 📱 Fully **Mobile-responsive** design for students on the go                                               |
| **Security & Roles**| 🔑 Secure **JWT auth** with Role-Based Access (Student, Admin, Guard) · ☁️ Real-time cloud sync                                        |

---

## 🏗️ Tech Stack

| Layer        | Tech                                                   | Why?                               |
| ------------ | ------------------------------------------------------ | ---------------------------------- |
| **Frontend** | React 18 · Vite · TailwindCSS · Lucide Icons           | Fast, responsive, beautiful UI     |
| **Backend**  | Node.js · Express                                      | Lightweight, scalable REST API     |
| **Database** | MongoDB + Mongoose                                     | Flexible, JSON‑friendly data model |
| **Security** | JWT + bcryptjs                                         | Proven, stateless authentication   |
| **Tools**    | `html5-qrcode` · `json2csv` · `date-fns`               | Robust scanning and data handling  |

---

## 🛠️ Local Setup

```bash
# 1. Clone the repo
$ git clone https://github.com/ArcheeJaiswal/OutPassify.git
$ cd OutPassify

# 2. Install client deps & run frontend
$ cd client
$ npm install
$ npm run dev                # http://localhost:5173

# 3. Install server deps & run API
$ cd ../server
$ npm install
$ npm run dev                # http://localhost:5001
```

### Environment Variables

Create `server/.env`:

```dotenv
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/outpassify
JWT_SECRET=superSecretKey
PORT=5001
```

> Tip: Make sure your MongoDB cluster is running or use a local instance at port 27017.

---

## 📂 Project Structure

```text
├── client/            # React frontend (Vite)
│   ├── src/
│   │   ├── components/# Reusable UI components & Layouts
│   │   ├── context/   # React Context (AuthContext)
│   │   └── pages/     # Application views grouped by roles (admin, student, guard)
├── server/            # Express backend
│   ├── controllers/   # Route handlers & business logic
│   ├── middleware/    # Auth and role verification
│   ├── models/        # Mongoose schemas (User, OutpassRequest, GuestPass)
│   └── routes/        # Express API routes
└── docs/              # Screenshots / assets
```

---

## 🛣️ Roadmap

* [ ] Biometric/RFID Card Support for gate entry
* [ ] Facial Recognition Verification
* [ ] Parent Notification via SMS/Email
* [ ] Analytics Dashboard with weekly/monthly charts

Got an idea? [Open an issue](https://github.com/ArcheeJaiswal/OutPassify/issues) or vote on an existing one!

---

## 🤝 Contributing

1. **Fork** the project and create your branch: `git checkout -b feature/amazing-feature`
2. Commit your changes: `git commit -m 'feat: add amazing feature'`
3. Push to the branch: `git push origin feature/amazing-feature`
4. Open a Pull Request 🙌

Please read our [Code of Conduct](CODE_OF_CONDUCT.md) first.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more info.

---

## 📫 Contact

* GitHub: [@ArcheeJaiswal](https://github.com/ArcheeJaiswal)
* Project Link: [https://github.com/ArcheeJaiswal/OutPassify](https://github.com/ArcheeJaiswal/OutPassify)

---

> Made with ❤️ – simplifying campus gate management.
