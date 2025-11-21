"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

import { BsArrowLeftShort } from "react-icons/bs";
import { FaBuffer, FaHistory, FaSchool } from "react-icons/fa";
import { MdDashboard, MdInventory2, MdKeyboardArrowUp, MdKeyboardArrowDown } from "react-icons/md";
import { GoIssueTracks } from "react-icons/go";
import { CgProfile } from "react-icons/cg";
import { IoSettings } from "react-icons/io5";
import { LuLogOut } from "react-icons/lu";
import { motion, AnimatePresence } from "framer-motion";

export default function Sidebar() {
  const [open, setOpen] = useState(true);
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <div className="flex">
      <motion.div
        animate={{ width: open ? 240 : 80 }}
        transition={{ duration: 0.3, type: "spring", stiffness: 200, damping: 30 }}
        className={`bg-zinc-800 h-screen p-5 pt-8 relative flex flex-col justify-between`}
        style={{ overflow: 'hidden' }}
      >
        <div>
          {/* Logo */}
          <motion.div
            className="flex flex-col items-center mb-5 mt-5"
            initial={false}
            animate={{ opacity: open ? 1 : 0, x: open ? 0 : -20 }}
            transition={{ duration: 0.3 }}
          >
            {open && (
                <Image
                  src="/Logo-DepEd-1.png"
                  alt="DepEd Logo"
                  width={170}
                  height={170}
                  priority
                />
            )}
            <h1
              className={`text-white font-medium text-2xl cursor-pointer duration-300 text-center ${open ? "visible" : "hidden"}`}
            >
              LR Inventory
            </h1>
          </motion.div>

          {/* Navigation */}
          <ul className="pt-2">
            {/* Dashboard */}
            <li
              className={`text-sm rounded-md mt-2 ${
                isActive("/dashboard") ? "bg-white text-black" : ""
              }`}
            >
              <Link
                href="/dashboard"
                className={`relative group flex items-center gap-x-4 p-2 rounded-md transition duration-300 ease-in-out focus:shadow-lg focus:outline-none focus:ring-0 active:shadow-lg z-10 ${
                  isActive("/dashboard") ? "bg-white text-black" : "text-white"
                }`}
              >
                <MdDashboard className="text-xl" />
                <span className={`${open ? "visible" : "hidden"} font-medium flex-1`}>
                  Dashboard
                </span>
              </Link>
            </li>

            {/* Inventory - Direct link to Materials */}
            <li
              className={`text-sm rounded-md mt-2 ${
                isActive("/inventory/materials") ? "bg-white text-black" : ""
              }`}
            >
              <Link
                href="/inventory/materials"
                className={`relative group flex items-center gap-x-4 p-2 rounded-md duration-300 ease-in-out focus:shadow-lg focus:outline-none focus:ring-0 active:shadow-lg z-10 ${
                  isActive("/inventory/materials") ? "bg-white text-black" : "text-white"
                }`}
              >
                <MdInventory2 className="text-xl" />
                <span className={`${open ? "visible" : "hidden"} font-medium flex-1`}>
                  Inventory
                </span>
              </Link>
            </li>

            {/* School */}
            <li
              className={`text-sm rounded-md mt-9  ${
                isActive("/school") ? "bg-white text-black" : ""
              }`}
            >
              <Link
                href="/school"
                className={`relative group flex items-center gap-x-4 p-2 rounded-md duration-300 ease-in-out focus:shadow-lg focus:outline-none focus:ring-0 active:shadow-lg z-10 ${
                  isActive("/school") ? "bg-white text-black" : "text-white"
                }`}
              >
                <FaSchool className="text-xl" />
                <span className={`${open ? "visible" : "hidden"} font-medium flex-1`}>
                  School
                </span>
              </Link>
            </li>

            {/* Issue Items */}
            <li
              className={`text-sm rounded-md mt-2 ${
                isActive("/issueItems") ? "bg-white text-black" : ""
              }`}
            >
              <Link
                href="/issueItems"
                className={`relative group flex items-center gap-x-4 p-2 rounded-md duration-300 ease-in-out focus:shadow-lg focus:outline-none focus:ring-0 active:shadow-lg z-10 ${
                  isActive("/issueItems") ? "bg-white text-black" : "text-white"
                }`}
              >
                <GoIssueTracks className="text-xl" />
                <span className={`${open ? "visible" : "hidden"} font-medium flex-1`}>
                  Issue Items
                </span>
              </Link>
            </li>

            <li
              className={`text-sm rounded-md mt-9  ${
                isActive("/history") ? "bg-white text-black" : ""
              }`}
            >
              <Link
                href="/history"
                className={`relative group flex items-center gap-x-4 p-2 rounded-md duration-300 ease-in-out focus:shadow-lg focus:outline-none focus:ring-0 active:shadow-lg z-10 ${
                  isActive("/history") ? "bg-white text-black" : "text-white"
                }`}
              >
                <FaHistory className="text-xl" />
                <span className={`${open ? "visible" : "hidden"} font-medium flex-1`}>
                  History
                </span>
              </Link>
            </li>

            {/* Profile */}
            <li
              className={`text-sm rounded-md mt-9 ${
                isActive("/profile") ? "bg-white text-black" : ""
              }`}
            >
              <Link
                href="/profile"
                className={`relative group flex items-center gap-x-4 p-2 rounded-md duration-300 ease-in-out focus:shadow-lg focus:outline-none focus:ring-0 active:shadow-lg z-10 ${
                  isActive("/profile") ? "bg-white text-black" : "text-white"
                }`}
              >
                <CgProfile className="text-xl" />
                <span className={`${open ? "visible" : "hidden"} font-medium flex-1`}>
                  Profile
                </span>
              </Link>
            </li>

            {/* Logout */}
            <li className="text-sm rounded-md mt-2">
              <Link
                href="/"
                className="relative group flex items-center gap-x-4 p-2 rounded-md text-white duration-300 ease-in-out focus:shadow-lg focus:outline-none focus:ring-0 active:shadow-lg z-10"
              >
                <LuLogOut className="text-xl" />
                <span className={`${open ? "visible" : "hidden"} font-medium flex-1`}>
                  Logout
                </span>
              </Link>
            </li>
          </ul>
        </div>
        {/* Toggle arrow at the bottom */}
        <button
          onClick={() => setOpen(!open)}
          className="mx-auto mb-2 mt-4 flex items-center justify-center bg-white text-blue-600 border border-blue-600 rounded-full p-2 shadow hover:bg-blue-100 transition"
          aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
        >
          <BsArrowLeftShort
            className={`text-xl transition-transform duration-300 ${open ? "rotate-180" : "rotate-0"}`}
          />
        </button>
      </motion.div>
    </div>
  );
}
