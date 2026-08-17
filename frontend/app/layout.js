import "./globals.css";

export const metadata = {
  title: "Smart Rental Tracking System",
  description: "Mini project prototype for tracking equipment and rentals, featuring demand forecasting and anomaly detection.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
