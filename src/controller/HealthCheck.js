export const HealthCheck = (req, res) => {
    return res.status(200).json({ status: "Running", uptime: process.uptime() })
}