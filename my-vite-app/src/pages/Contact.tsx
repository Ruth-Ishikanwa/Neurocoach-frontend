import React from "react";
import { motion } from "framer-motion";

const contactData = {
  name: "NeuroCoach Team",
  address: {
    street: "Nationalstraat 2000",
    city: "Antwerp",
    state: "Flanders",
    zip: "2000",
  },
  phone: "555-555-5555",
  contactMessage: "We'd love to hear from you! Reach out to learn more about NeuroCoach or to provide feedback on our project.",
};

const Contact: React.FC = () => {
  const { name, address, phone, contactMessage } = contactData;
  const { street, city, state, zip } = address;

  return (
      <section className="text-center py-32 px-6 relative overflow-hidden text-white w-screen min-h-screen flex flex-col items-center justify-start bg-gradient-to-b from-blue-800 to-green-600">
        <div className="container mx-auto py-10 px-6 text-center">
          <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
          >
            <h1 className="text-6xl font-extrabold mb-12 drop-shadow-lg">Connect with NeuroCoach</h1>
            <p className="text-purple-200 text-xl max-w-3xl mx-auto font-semibold">{contactMessage}</p>
          </motion.div>
        </div>

        <div className="flex flex-col md:flex-row justify-center gap-10 mt-10 w-full max-w-5xl">
          {/* Contact Form */}
          <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1 }}
              className="bg-gray-800 p-6 rounded-md shadow-md w-full md:w-2/3"
          >
            <form id="contactForm">
              <div className="mb-4">
                <label htmlFor="contactName" className="block">Full Name</label>
                <input type="text" id="contactName" className="w-full p-2 rounded-md text-black" />
              </div>
              <div className="mb-4">
                <label htmlFor="contactEmail" className="block">Email Address</label>
                <input type="email" id="contactEmail" className="w-full p-2 rounded-md text-black" />
              </div>
              <div className="mb-4">
                <label htmlFor="contactMessage" className="block">Your Message</label>
                <textarea id="contactMessage" rows={5} className="w-full p-2 rounded-md text-black"></textarea>
              </div>
              <button className="bg-blue-500 px-4 py-2 rounded-md text-white hover:bg-blue-600">
                Send Message
              </button>
            </form>
          </motion.div>

          {/* Contact Information */}
          <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1 }}
              className="bg-gray-900 p-6 rounded-md shadow-md w-full md:w-1/3"
          >
            <h4 className="text-lg font-semibold">Contact Information</h4>
            <p className="mt-2">
              {name}
              <br />
              {street}, {city}, {state} {zip}
              <br />
              <span>{phone}</span>
            </p>
          </motion.div>
        </div>

      </section>
  );
};

export default Contact;
