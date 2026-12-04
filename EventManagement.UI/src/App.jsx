import { useState, useEffect } from "react";
import "./App.css";

function App() {
    const [activePage, setActivePage] = useState("Dashboard");

    // Login states
    const [email, setEmail] = useState("");
    const [fullName, setFullName] = useState("");
    const [registerEmail, setRegisterEmail] = useState("");
    const [registerPassword, setRegisterPassword] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [token, setToken] = useState("");
    const [userRole, setUserRole] = useState("");

    // Event and booking states
    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);

    const API_URL = "https://localhost:7124/api";

    // Fetch published events
    const fetchEvents = async () => {
        try {
            const response = await fetch(`${API_URL}/Events`);

            if (!response.ok) {
                throw new Error("Unable to fetch events");
            }

            const data = await response.json();
            setEvents(data);

        } catch (error) {
            console.error("Event Error:", error);
        }
    };

    // Load events when application starts
    useEffect(() => {
        fetchEvents();
    }, []);

    // Login function
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API_URL}/Auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });
            <button onClick={() => setActivePage("Register")}>
                Register
            </button>
            const handleRegister = async () => {
                try {
                    const response = await fetch(`${API_URL}/Auth/register`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            fullName: fullName,
                            email: registerEmail,
                            password: registerPassword,
                            role: "Participant"
                        })
                    });

                    const data = await response.json();

                    if (!response.ok) {
                        setMessage(data.message || JSON.stringify(data));
                        return;
                    }

                    setMessage("Registration successful! Please login.");
                    setFullName("");
                    setRegisterEmail("");
                    setRegisterPassword("");
                    setActivePage("Login");

                } catch (error) {
                    setMessage("Registration failed. Please try again.");
                }
            };

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Login failed");
                return;
            }

            setToken(data.token);
            setUserRole(data.roles[0]);
            setMessage("Login successful!");

            setPassword("");
            setActivePage("Dashboard");

        } catch (error) {
            console.error("Login Error:", error);
            setMessage("Unable to connect to server.");
        }
    };

    // Logout function
    const handleLogout = () => {
        setToken("");
        setUserRole("");
        setBookings([]);
        setMessage("Logged out successfully.");
        setActivePage("Dashboard");
    };

    // Book event
    const handleBookEvent = async (eventId) => {
        if (!token) {
            setMessage("Please login first!");
            setActivePage("Login");
            return;
        }

        if (userRole !== "Participant") {
            setMessage("Only participants can book events.");
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/Bookings/${eventId}`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Booking failed.");
                return;
            }

            setMessage(data.message || "Booking successful!");

            fetchBookings();

        } catch (error) {
            console.error("Booking Error:", error);
            setMessage("Unable to connect to server.");
        }
    };

    // Fetch participant booking history
    const fetchBookings = async () => {
        if (!token) {
            setMessage("Please login first.");
            setActivePage("Login");
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/Bookings/my-bookings`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage("Unable to fetch bookings.");
                return;
            }

            setBookings(data);

        } catch (error) {
            console.error("Booking History Error:", error);
            setMessage("Unable to connect to server.");
        }
    };

    // Cancel booking
    const handleCancelBooking = async (bookingId) => {
        try {
            const response = await fetch(
                `${API_URL}/Bookings/${bookingId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                const errorText = await response.text();
                setMessage(errorText || "Cancellation failed.");
                return;
            }

            setMessage("Booking cancelled successfully!");

            fetchBookings();

        } catch (error) {
            console.error("Cancellation Error:", error);
            setMessage("Unable to connect to server.");
        }
    };

    // Navigation menu
    const menu = [
        "Dashboard",
        "Browse Events",
        "My Bookings",
        "Login"
    ];

    return (
        <div className="app">

            {/* Sidebar */}
            <aside className="sidebar">

                <h2>EventHub</h2>

                <p className="subtitle">
                    Event Management System
                </p>

                {menu.map((item) => (
                    <button
                        key={item}
                        className={activePage === item ? "active" : ""}
                        onClick={() => {
                            setActivePage(item);

                            if (item === "My Bookings") {
                                fetchBookings();
                            }

                            setMessage("");
                        }}
                    >
                        {item}
                    </button>
                ))}

                {token && (
                    <button onClick={handleLogout}>
                        Logout
                    </button>
                )}

            </aside>

            {/* Main Content */}
            <main className="main">

                <header>
                    <div>
                        <h1>{activePage}</h1>
                        <p>Welcome to Event Management System</p>
                    </div>

                    <button className="profile">
                        {userRole || "Guest"}
                    </button>
                </header>

                {message && (
                    <div className="welcome">
                        {message}
                    </div>
                )}

                {/* Dashboard */}
                {activePage === "Dashboard" && (
                    <>
                        <h2>Dashboard Overview</h2>

                        <div className="cards">

                            <div className="card">
                                <h3>Total Events</h3>
                                <h1>{events.length}</h1>
                            </div>

                            <div className="card">
                                <h3>My Bookings</h3>
                                <h1>{bookings.length}</h1>
                            </div>

                            <div className="card">
                                <h3>Upcoming Events</h3>
                                <h1>
                                    {
                                        events.filter(
                                            (event) =>
                                                new Date(event.eventDate) > new Date()
                                        ).length
                                    }
                                </h1>
                            </div>

                        </div>

                        <div className="welcome">
                            <h2>Welcome to EventHub!</h2>

                            <p>
                                Discover events, book your seats and
                                manage your registrations from one place.
                            </p>

                            <button
                                onClick={() => setActivePage("Browse Events")}
                            >
                                Explore Events
                            </button>
                        </div>
                    </>
                )}

                {/* Browse Events */}
                {activePage === "Browse Events" && (
                    <div className="welcome">

                        <h2>Available Events</h2>

                        {events.length === 0 ? (
                            <p>No events available.</p>
                        ) : (
                            events.map((event) => (

                                <div className="card" key={event.id}>

                                    <h3>{event.title}</h3>

                                    <p>{event.description}</p>

                                    <p>Category: {event.category}</p>

                                    <p>Location: {event.location}</p>

                                    <p>
                                        Date: {new Date(event.eventDate).toLocaleString()}
                                    </p>

                                    <p>Capacity: {event.capacity}</p>

                                    <button
                                        onClick={() => handleBookEvent(event.id)}
                                    >
                                        Book Event
                                    </button>

                                </div>

                            ))
                        )}

                    </div>
                )}

                {/* My Bookings */}
                {activePage === "My Bookings" && (
                    <div className="welcome">

                        <h2>My Bookings</h2>

                        {!token ? (
                            <p>Please login to view your bookings.</p>
                        ) : bookings.length === 0 ? (
                            <p>No bookings found.</p>
                        ) : (
                            bookings.map((booking) => (

                                <div className="card" key={booking.id}>

                                    <h3>Booking ID: {booking.id}</h3>

                                    <p>Event ID: {booking.eventId}</p>

                                    <p>Status: {booking.status}</p>

                                    <p>
                                        Booking Date:{" "}
                                        {new Date(booking.bookingDate).toLocaleString()}
                                    </p>

                                    {booking.status !== "Cancelled" && (
                                        <button
                                            onClick={() =>
                                                handleCancelBooking(booking.id)
                                            }
                                        >
                                            Cancel Booking
                                        </button>
                                    )}

                                </div>

                            ))
                        )}

                    </div>
                )}

                {/* Login */}
                {activePage === "Login" && (
                    <div className="welcome">

                        <h2>Login to EventHub</h2>

                        <form onSubmit={handleLogin}>

                            <input
                                type="email"
                                placeholder="Enter Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />

                            <input
                                type="password"
                                placeholder="Enter Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />

                            <button type="submit">
                                Login
                            </button>

                        </form>

                    </div>
                )}

            </main>

        </div>
    );
    {
        activePage === "Register" && (
            <div className="content-section">
                <h2>Participant Registration</h2>

                <div className="login-form">
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                    />

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                    />

                    <button onClick={handleRegister}>
                        Register
                    </button>
                </div>
            </div>
        )
    }
}

export default App;