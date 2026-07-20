const express = require("express");
const router = express.Router();
const { 
    createUser, 
    authUser, 
    getUserProfile, 
    getUsers, 
    deleteUser, 
    updateUser 
} = require("../controller/usercontroller");
const { protect, admin } = require("../middleware/authMiddleware");

// Public routes
router.post("/register", createUser);
router.post("/login", authUser);

// Protected routes
router.route("/profile").get(protect, getUserProfile);

// Admin routes
router.route("/")
    .get(protect, admin, getUsers);

router.route("/:id")
    .delete(protect, admin, deleteUser)
    .put(protect, admin, updateUser);

module.exports = router;