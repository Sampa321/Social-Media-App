import React, { useEffect, useState } from 'react'
import {Link} from "react-router-dom";
import {Users, MessageCircle, Image, Sparkles,ArrowRight, Heart,UserRound} from "lucide-react";
import meetlyImage from "../assets/meetly-left-illustration.png"


export default function Home() {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
  const [user, setUser] = useState({})
  const [loading, setLoading] = useState(true);
  
  useEffect(() =>{
    async function getProfile() {
      try {
        const response = await fetch(BACKEND_URL + "/user/profile",{
      credentials : "include"
    })
    const data = await response.json();  // Conver json to js object

    if(!response.ok || data.success === false)
    {
      console.error(data.message || "Unable to load profile");
      return;
    }
    setUser(data.user);
      } catch (error) {
        console.log("Profile error : ", error);
      }finally{
        setLoading(false);
      }
    }
    getProfile();
  }, [BACKEND_URL])
  

  const features = [
    {
      icon : Users,
      title :"Find Friends",
      description: "Discover new people and build meaningful friendships.",
      color: "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400",
      link: "/friends",
    },
    {
      icon: Image,
      title: "Share Moments",
      description: "Share your favourite photos and memories.",
      color: "bg-pink-100 text-pink-600 dark:bg-pink-500/20 dark:text-pink-400",
      link: "/feeds",
    },
    {
      icon: MessageCircle,
      title: "Chat Together",
      description: "Stay connected with your friends anytime.",
      color: "bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400",
      link: "/chat",
    },
  ]
  

  return (
     <main className="min-h-screen bg-slate-50 text-gray-900 transition-colors duration-300 dark:bg-gray-950 dark:text-white">

      {/* Hero Section */}
      <section className="relative overflow-hidden px-6 py-16 lg:px-16 lg:py-24">

        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-purple-400/20 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          {/* Left Content */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              <Sparkles size={17} />
              Welcome to your social world
            </div>

            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Hello,{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
                {loading ? "Friend" : user.name || "Friend"}
              </span>
              <br />
              Let's Connect!
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-gray-600 dark:text-gray-400">
              Your world, your people, your moments. Discover new friends,
              share your experiences and make beautiful memories with Meetly.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/feeds"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-7 py-4 font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
              >
                Explore Feeds <ArrowRight size={19} />
              </Link>

              <Link
                to="/profile"
                className="rounded-xl border border-gray-300 bg-white px-7 py-4 font-semibold text-gray-800 transition hover:border-indigo-500 hover:text-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                My Profile
              </Link>
            </div>
          </div>

          {/* Right Image */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute inset-5 rounded-full bg-gradient-to-r from-indigo-400/30 to-pink-400/30 blur-3xl" />

            <div className="relative rounded-3xl border border-white bg-white/80 p-5 shadow-2xl backdrop-blur-xl dark:border-gray-700 dark:bg-gray-900/80 sm:p-8">
              <img
                src={meetlyImage}
                alt="Friends connecting on Meetly"
                className="mx-auto w-full object-contain"
              />

              <div className="absolute -left-3 top-10 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-xl dark:bg-gray-800 sm:-left-8">
                <div className="rounded-xl bg-pink-100 p-3 text-pink-600 dark:bg-pink-500/20">
                  <Heart fill="currentColor" size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold dark:text-white">New Like!</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Someone liked your post
                  </p>
                </div>
              </div>

              <div className="absolute -bottom-4 -right-3 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-xl dark:bg-gray-800 sm:-right-7">
                <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-500/20">
                  <MessageCircle size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold dark:text-white">New Message</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Stay connected!
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Profile Section */}
      <section className="px-6 py-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-8">

            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="relative">
                <img
                  src={
                    user.image ||
                    "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                  }
                  alt="User profile"
                  className="h-24 w-24 rounded-full border-4 border-indigo-200 object-cover dark:border-indigo-500/40"
                />
                <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white bg-green-500 dark:border-gray-900" />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                  YOUR ACCOUNT
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  {loading ? "Loading profile..." : user.name || "Meetly User"}
                </h2>

                <p className="mt-1 text-gray-500 dark:text-gray-400">
                  {user.email || "Your email will appear here"}
                </p>

                {user.bio && (
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    {user.bio}
                  </p>
                )}
              </div>

              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-5 py-3 font-semibold text-indigo-600 transition hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:hover:bg-indigo-500/20"
              >
                <UserRound size={18} />
                View Profile
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-16 lg:px-16">
        <div className="mx-auto max-w-7xl">

          <div className="mb-12 text-center">
            <p className="font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Explore Meetly
            </p>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Everything starts with a connection
            </h2>

            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Explore features and make your social experience better.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={index}
                  className="group rounded-3xl border border-gray-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-indigo-300 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900 dark:hover:border-indigo-500/50"
                >
                  <div className={`mb-6 inline-flex rounded-2xl p-4 ${feature.color}`}>
                    <Icon size={30} />
                  </div>

                  <h3 className="text-xl font-bold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 leading-7 text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>

                  <Link
                    to={feature.link}
                    className="mt-6 inline-flex items-center gap-2 font-semibold text-indigo-600 transition group-hover:gap-3 dark:text-indigo-400"
                  >
                    Explore <ArrowRight size={18} />
                  </Link>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-6 pb-20 lg:px-16">
        <div className="mx-auto max-w-7xl rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-7 py-16 text-center text-white shadow-xl sm:px-12">

          <Sparkles size={36} className="mx-auto mb-5" />

          <h2 className="text-3xl font-extrabold sm:text-5xl">
            Make Every Moment Social!
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-indigo-100">
            Share your story, connect with friends and discover a world of
            possibilities with Meetly.
          </p>

          <Link
            to="/feeds"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-bold text-indigo-700 transition hover:-translate-y-1 hover:bg-indigo-50"
          >
            Start Exploring <ArrowRight size={19} />
          </Link>

        </div>
      </section>

    </main>
  )
} 


