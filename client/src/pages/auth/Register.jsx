import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    Layers,
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    CheckCircle,
    Info
} from "lucide-react";

import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const Register = () => {

    const { register } = useAuth();
    const navigate = useNavigate();

    // Form states
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Handle registration
    const handleSubmit = async (e) => {

        e.preventDefault();

        // Validate name
        if (!name.trim()) {
            toast.error("Please enter your name");
            return;
        }

        // Validate password length
        if (password.length < 8) {
            toast.error(
                "Password must contain at least 8 characters"
            );
            return;
        }

        // Check bcrypt password size limit
        if (new TextEncoder().encode(password).length > 72) {
            toast.error("Password is too long");
            return;
        }

        // Check whether passwords match
        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        setLoading(true);

        try {

            const user = await register(
                name.trim(),
                email.trim(),
                password
            );

            toast.success("Account created successfully!");

            // Redirect to dashboard
            navigate(`/${user.role}/dashboard`, {
                replace: true
            });

        } catch (error) {

    console.error("Registration error:", error);

    toast.error(
        error.response?.data?.message ||
        "Registration failed. Please try again."
    );

} finally {
    setLoading(false);
}
    };

    // Common input styling
    const inputClass = `w-full border border-slate-300
        rounded-lg py-3 pl-11 pr-4 outline-none
        focus:ring-2 focus:ring-indigo-500`;

    const labelClass = `block text-sm font-medium
        text-slate-700 mb-2`;

    const iconClass = `absolute left-3 top-3.5
        text-slate-400`;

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
                        Build better.
                        <br />
                        Together.
                    </h2>

                    <p className="text-slate-400 mt-6 text-lg">
                        Join your team and simplify the way
                        you manage projects and tasks.
                    </p>

                    <div className="mt-8 space-y-5">

                        {[
                            "Organize your daily tasks",
                            "Collaborate with your team",
                            "Track your performance"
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


            {/* Right Registration Section */}

            <div className="w-full lg:w-1/2 flex
                items-center justify-center bg-white p-8">

                <div className="w-full max-w-md">

                    {/* Mobile Logo */}

                    <div className="flex lg:hidden items-center
                        gap-3 mb-8">

                        <div className="bg-indigo-600 text-white
                            p-3 rounded-xl">
                            <Layers size={25} />
                        </div>

                        <h1 className="text-2xl font-bold">
                            ProjectFlow
                        </h1>

                    </div>

                    <h2 className="text-3xl font-bold text-slate-900">
                        Create an account
                    </h2>

                    <p className="text-slate-500 mt-2">
                        Get started with ProjectFlow.
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="mt-8 space-y-5"
                    >

                        {/* Full Name */}

                        <div>

                            <label
                                htmlFor="name"
                                className={labelClass}
                            >
                                Full name
                            </label>

                            <div className="relative">

                                <User
                                    size={20}
                                    className={iconClass}
                                />

                                <input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                    placeholder="Enter your name"
                                    autoComplete="name"
                                    maxLength={100}
                                    required
                                    className={inputClass}
                                />

                            </div>

                        </div>


                        {/* Email Address */}

                        <div>

                            <label
                                htmlFor="email"
                                className={labelClass}
                            >
                                Email address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={20}
                                    className={iconClass}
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
                                    className={inputClass}
                                />

                            </div>

                        </div>


                        {/* Password */}

                        <div>

                            <label
                                htmlFor="password"
                                className={labelClass}
                            >
                                Password
                            </label>

                            <div className="relative">

                                <Lock
                                    size={20}
                                    className={iconClass}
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
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    required
                                    minLength={8}
                                    className={`${inputClass} pr-12`}
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        showPassword
                                            ? "Hide passwords"
                                            : "Show passwords"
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

                            <p className="text-xs text-slate-500 mt-2">
                                Use at least 8 characters.
                            </p>

                        </div>


                        {/* Confirm Password */}

                        <div>

                            <label
                                htmlFor="confirmPassword"
                                className={labelClass}
                            >
                                Confirm password
                            </label>

                            <div className="relative">

                                <Lock
                                    size={20}
                                    className={iconClass}
                                />

                                <input
                                    id="confirmPassword"
                                    type={
                                        showPassword ? "text" : "password"
                                    }
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    placeholder="Confirm your password"
                                    autoComplete="new-password"
                                    required
                                    className={inputClass}
                                />

                            </div>

                        </div>


                        {/* Role Information */}

                        <div className="flex items-center gap-3
                            bg-indigo-50 text-indigo-700
                            p-3 rounded-lg text-sm">

                            <Info size={20} className="shrink-0" />

                            <p>
                                New accounts are registered as Developers.
                            </p>

                        </div>


                        {/* Registration Button */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-indigo-600
                            hover:bg-indigo-700 text-white
                            font-semibold py-3 rounded-lg
                            transition-colors disabled:opacity-50
                            disabled:cursor-not-allowed"
                        >

                            {loading
                                ? "Creating account..."
                                : "Create account"
                            }

                        </button>

                    </form>


                    {/* Login Link */}

                    <p className="text-center text-slate-500 mt-6">

                        Already have an account?{" "}

                        <Link
                            to="/login"
                            className="text-indigo-600 font-semibold
                            hover:underline"
                        >
                            Sign in
                        </Link>

                    </p>

                </div>

            </div>

        </div>
    );
};

export default Register;