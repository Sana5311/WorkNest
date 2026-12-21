import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Layers,
    Mail,
    Lock,
    Eye,
    EyeOff,
    CheckCircle
} from "lucide-react";

import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const Login = () => {

    const { login } = useAuth();
    const navigate = useNavigate();

    // Form states
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Handle login form submission
    const handleSubmit = async (e) => {

        e.preventDefault();
        setLoading(true);

        try {

            const user = await login(email, password);

            toast.success("Login successful!");

            // Redirect according to user role
            navigate(`/${user.role}/dashboard`, {
                replace: true
            });

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="min-h-screen flex">

            {/* Left Branding Section */}

            <div className="hidden lg:flex lg:w-1/2
                bg-slate-900 text-white flex-col
                justify-between p-12">

                <div className="flex items-center gap-3">

                    <div className="bg-indigo-600 p-3 rounded-xl">
                        <Layers size={28} />
                    </div>

                    <h1 className="text-2xl font-bold">
                        ProjectFlow
                    </h1>

                </div>

                <div>

                    <h2 className="text-5xl font-bold leading-tight">
                        Manage projects.
                        <br />
                        Empower teams.
                    </h2>

                    <p className="text-slate-400 mt-6 text-lg">
                        Organize tasks, collaborate with your
                        team and deliver projects on time.
                    </p>

                    <div className="mt-8 space-y-5">

                        {[
                            "Smart project management",
                            "Seamless team collaboration",
                            "Real-time progress tracking"
                        ].map((feature) => (

                            <div
                                key={feature}
                                className="flex items-center gap-3"
                            >
                                <CheckCircle
                                    className="text-indigo-400"
                                    size={22}
                                />

                                <span>{feature}</span>
                            </div>

                        ))}

                    </div>

                </div>

                <p className="text-slate-500 text-sm">
                    © 2026 ProjectFlow
                </p>

            </div>


            {/* Right Login Section */}

            <div className="w-full lg:w-1/2 flex
                items-center justify-center bg-white p-8">

                <div className="w-full max-w-md">

                    {/* Mobile Logo */}

                    <div className="flex lg:hidden items-center
                        gap-3 mb-10">

                        <div className="bg-indigo-600 text-white
                            p-3 rounded-xl">
                            <Layers size={25} />
                        </div>

                        <h1 className="text-2xl font-bold">
                            ProjectFlow
                        </h1>

                    </div>

                    <h2 className="text-3xl font-bold text-slate-900">
                        Welcome back
                    </h2>

                    <p className="text-slate-500 mt-2">
                        Sign in to your ProjectFlow account.
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="mt-8 space-y-6"
                    >

                        {/* Email Input */}

                        <div>

                            <label
                                htmlFor="email"
                                className="block text-sm font-medium
                                text-slate-700 mb-2"
                            >
                                Email address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={20}
                                    className="absolute left-3 top-3.5
                                    text-slate-400"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) =>
                                        setEmail(e.target.value)
                                    }
                                    placeholder="Enter your email"
                                    autoComplete="email"
                                    required
                                    className="w-full border border-slate-300
                                    rounded-lg py-3 pl-11 pr-4
                                    outline-none focus:ring-2
                                    focus:ring-indigo-500"
                                />

                            </div>

                        </div>


                        {/* Password Input */}

                        <div>

                            <label
                                htmlFor="password"
                                className="block text-sm font-medium
                                text-slate-700 mb-2"
                            >
                                Password
                            </label>

                            <div className="relative">

                                <Lock
                                    size={20}
                                    className="absolute left-3 top-3.5
                                    text-slate-400"
                                />

                                <input
                                    id="password"
                                    type={
                                        showPassword ? "text" : "password"
                                    }
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full border border-slate-300
                                    rounded-lg py-3 pl-11 pr-12
                                    outline-none focus:ring-2
                                    focus:ring-indigo-500"
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3 top-3.5
                                    text-slate-400"
                                >
                                    {showPassword
                                        ? <EyeOff size={20} />
                                        : <Eye size={20} />
                                    }
                                </button>

                            </div>

                        </div>


                        {/* Login Button */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600
                            hover:bg-indigo-700 text-white
                            font-semibold py-3 rounded-lg
                            transition-colors disabled:opacity-50
                            disabled:cursor-not-allowed"
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>

                    </form>


                    {/* Registration Link */}

                    <p className="text-center text-slate-500 mt-8">

                        Don't have an account?{" "}

                        <Link
                            to="/register"
                            className="text-indigo-600 font-semibold
                            hover:underline"
                        >
                            Create account
                        </Link>

                    </p>

                </div>

            </div>

        </div>
    );
};

export default Login;