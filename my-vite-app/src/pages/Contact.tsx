import React from "react";
import { motion } from "framer-motion";
import {Phone, Mail, MapPin, Clock, User, MessageSquare, Send, Gitlab} from "lucide-react";
import {DiscordIcon, TwitterIcon} from "@/components/icons.tsx";
import DefaultLayout from "@/layouts/default.tsx";

const contactData = {
  name: "NeuroCoach Team",
  address: {
    street: "Nationalstraat 2000",
    city: "Antwerp",
    state: "Flanders",
    zip: "2000",
  },
  phone: "555-555-5555",
  email: "contact@neurocoach.com",
  hours: "Mon-Fri: 9am-5pm",
  contactMessage: "We'd love to hear from you! Reach out to learn more about NeuroCoach or to provide feedback on our project.",
};

const Contact: React.FC = () => {
  const { name, address, phone, email, hours, contactMessage } = contactData;
  const { street, city, state, zip } = address;

  return (
      <DefaultLayout>
      <section className="text-center py-32 px-6 relative overflow-hidden text-white w-screen min-h-screen flex flex-col items-center justify-start bg-gradient-to-b from-green-500 to-yellow-100">
        <div className="container mx-auto py-10 px-6 text-center">
          <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
          >
            <h1 className="text-6xl font-extrabold mb-12 drop-shadow-lg">Connect with NeuroCoach</h1>
            <p className="text-purple-100 text-xl max-w-3xl mx-auto font-semibold">{contactMessage}</p>
          </motion.div>
        </div>
        <div className="flex flex-col md:flex-row justify-center gap-10 mt-10 max-w-4xl">
          {/* Contact Form Card */}
          <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1 }}
              className="text-center p-0 rounded-md shadow-lg w-full md:w-1/2 flex flex-col overflow-hidden"
          >
            {/* Form Header Section with Matching Style */}
            <div className="relative bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-300 via-green-200 via-yellow-100 to-yellow-200 p-8 pb-16">
              <h3 className="text-2xl font-bold text-gray-600 mb-2">Send us a Message</h3>
              <p className="text-blue-950">We'll get back to you soon</p>
            </div>

            {/* Form Fields Section */}
            <div className="bg-transparent text-left p-6 pt-4 flex-grow">
              <form id="contactForm" className="h-full flex flex-col">
                <div className="flex items-center py-4 border-b border-gray-100">
                  <div className="bg-blue-100 p-3 rounded-full mr-4">
                    <User className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="w-full">
                    <label htmlFor="contactName" className="text-gray-700 text-sm">Full Name</label>
                    <input
                        type="text"
                        id="contactName"
                        className="w-full p-2 rounded-md text-gray-700 bg-white/20 shadow-md focus:outline-none focus:ring-2 focus:ring-blue-300"
                    />
                  </div>
                </div>

                <div className="flex items-center py-4 border-b border-gray-100">
                  <div className="bg-green-100 p-3 rounded-full mr-4">
                    <Mail className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="w-full">
                    <label htmlFor="contactEmail" className="text-gray-700 text-sm">Email Address</label>
                    <input
                        type="email"
                        id="contactEmail"
                        className="w-full p-2 rounded-md text-gray-700 bg-white/20 shadow-md focus:outline-none focus:ring-2 focus:ring-green-300"
                    />
                  </div>
                </div>

                <div className="flex items-start py-4 flex-grow">
                  <div className="bg-purple-100 p-3 rounded-full mr-4 mt-1">
                    <MessageSquare className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="w-full h-full">
                    <label htmlFor="contactMessage" className="text-gray-700 text-sm">Your Message</label>
                    <textarea
                        id="contactMessage"
                        rows={3}
                        className="w-full h-full min-h-24 p-1.5 rounded-md text-gray-700 bg-white/20 shadow-md focus:outline-none focus:ring-2 focus:ring-purple-300"
                    ></textarea>
                  </div>
                </div>
              </form>
            </div>

            {/* Form Submit Button */}
            <div className="bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-300 via-green-200 via-yellow-100 to-yellow-200 p-4 flex justify-center mt-auto">
              <button className="bg-blue-500 px-6 py-2 rounded-full text-white hover:bg-blue-600 flex items-center">
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </button>
            </div>
          </motion.div>

          {/* Contact Information Card */}
          <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1 }}
              className="text-center p-0 rounded-md shadow-lg w-full md:w-1/2 flex flex-col overflow-hidden"
          >
            {/* Header Section with Wave Background */}
            <div className="relative bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-300 via-green-200 via-yellow-100 to-yellow-200 p-8 pb-16">
              <h3 className="text-2xl font-bold text-gray-600 mb-2">{name}</h3>
              <p className="text-blue-950">We're here for you</p>
            </div>

            {/* Contact Details Section */}
            <div className="bg-transparent text-left p-6 pt-3 flex-grow">
              <div className="flex items-center py-4 border-b border-gray-100">
                <div className="bg-blue-100 p-3 rounded-full mr-4">
                  <MapPin className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-gray-700 font-medium">
                    {street}<br />
                    {city}, {state} {zip}
                  </p>
                </div>
              </div>

              <div className="flex items-center py-5 border-b border-gray-100">
                <div className="bg-green-100 p-3 rounded-full mr-4">
                  <Phone className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-gray-700 font-medium">{phone}</p>
                </div>
              </div>

              <div className="flex items-center py-5 border-b border-gray-100">
                <div className="bg-purple-100 p-3 rounded-full mr-4">
                  <Mail className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-gray-700 font-medium">{email}</p>
                </div>
              </div>

              <div className="flex items-center py-5">
                <div className="bg-yellow-100 p-3 rounded-full mr-4">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-gray-700 font-medium">{hours}</p>
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-300 via-green-200 via-yellow-100 to-yellow-200 p-4 flex justify-center space-x-4 mt-auto">
              <a href="#" className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600">
                <Gitlab size={20} className="text-white"/>
              </a>
              <a href="#" className="p-2 bg-blue-400 text-white rounded-full hover:bg-blue-500">
                <TwitterIcon size={20} className="text-white"/>
              </a>
              <a href="#" className="p-2 bg-pink-500 text-white rounded-full hover:bg-pink-600">
                <DiscordIcon size={20} className="text-white"/>
              </a>
            </div>
          </motion.div>
        </div>
      </section>
      </DefaultLayout>
  );
};

export default Contact;
