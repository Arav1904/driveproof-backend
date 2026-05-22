const pool = require("../config/db");

// START TRIP
const startTrip = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    const newTrip = await pool.query(
      `INSERT INTO trips (user_id, start_time, start_lat, start_lng)
       VALUES ($1, NOW(), $2, $3)
       RETURNING *`,
      [req.user.userId, latitude, longitude]
    );

    res.status(201).json(newTrip.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Could not start trip" });
  }
};

// ADD GPS POINT
// ADD GPS POINT + UPDATE ANALYTICS
const addTripPoint = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { latitude, longitude, speed } = req.body;

    if (!latitude || !longitude || speed == null) {
      return res.status(400).json({ error: "Latitude, longitude and speed required" });
    }

    // 1️⃣ Insert GPS point
    await pool.query(
      `INSERT INTO trip_points (trip_id, latitude, longitude, speed)
       VALUES ($1, $2, $3, $4)`,
      [tripId, latitude, longitude, speed]
    );

    // 2️⃣ Get current trip stats
    const tripData = await pool.query(
      `SELECT avg_speed, max_speed, overspeed_count
       FROM trips
       WHERE id = $1`,
      [tripId]
    );

    if (tripData.rows.length === 0) {
        return res.status(404).json({ error: "Trip not found" });
    }

    const trip = tripData.rows[0];

    let newMaxSpeed = trip.max_speed || 0;
    let newOverspeedCount = trip.overspeed_count || 0;

    // 3️⃣ Update max speed
    if (speed > newMaxSpeed) {
      newMaxSpeed = speed;
    }

    // 4️⃣ Count overspeed (limit = 80 km/h)
    if (speed > 80) {
      newOverspeedCount += 1;
    }

    // 5️⃣ Calculate new average speed
    const speedData = await pool.query(
      `SELECT AVG(speed) as avg_speed
       FROM trip_points
       WHERE trip_id = $1`,
      [tripId]
    );

    const newAvgSpeed = speedData.rows[0].avg_speed || 0;

    // 6️⃣ Update trip analytics
    await pool.query(
      `UPDATE trips
       SET avg_speed = $1,
           max_speed = $2,
           overspeed_count = $3
       WHERE id = $4`,
      [newAvgSpeed, newMaxSpeed, newOverspeedCount, tripId]
    );

    res.json({
      message: "Point added & trip analytics updated",
      max_speed: newMaxSpeed,
      avg_speed: newAvgSpeed,
      overspeed_count: newOverspeedCount
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Could not add point" });
  }
};

// END TRIP + FINAL ANALYTICS
const endTrip = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { latitude, longitude } = req.body;

    // 1️⃣ Get trip start time
    const tripData = await pool.query(
      `SELECT start_time, overspeed_count, total_distance
       FROM trips
       WHERE id = $1`,
      [tripId]
    );

    if (tripData.rows.length === 0) {
      return res.status(404).json({ error: "Trip not found" });
    }

    const trip = tripData.rows[0];

    // 2️⃣ Calculate duration in minutes
    const durationResult = await pool.query(
      `SELECT EXTRACT(EPOCH FROM (NOW() - $1)) / 60 AS duration_minutes`,
      [trip.start_time]
    );

    const durationMinutes = Math.round(durationResult.rows[0].duration_minutes);

    // 3️⃣ Driving Score Logic
    // Start with 100 points
    let score = 100;

    // Deduct 10 points per overspeed
    score -= trip.overspeed_count * 10;

    // Ensure score does not go below 0
    if (score < 0) score = 0;

    // 4️⃣ Update trip with final data
    const updatedTrip = await pool.query(
      `UPDATE trips
       SET end_time = NOW(),
           end_lat = $1,
           end_lng = $2,
           duration_minutes = $3,
           driving_score = $4
       WHERE id = $5
       RETURNING *`,
      [latitude, longitude, durationMinutes, score, tripId]
    );

    res.json({
      message: "Trip ended successfully",
      trip: updatedTrip.rows[0]
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Could not end trip" });
  }
};

// GET USER TRIPS WITH ANALYTICS
const getUserTrips = async (req, res) => {
  try {
    const trips = await pool.query(
      `SELECT 
          id,
          start_time,
          end_time,
          total_distance,
          avg_speed,
          max_speed,
          overspeed_count,
          driving_score,
          duration_minutes,
          created_at
       FROM trips
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.userId]
    );

    res.json(trips.rows);

  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Could not fetch trips" });
  }
};

module.exports = {
  startTrip,
  addTripPoint,
  endTrip,
  getUserTrips
};