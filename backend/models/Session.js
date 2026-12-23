import mongoose from 'mongoose';

/**
 * A server-side login session.
 *
 * When a student or admin signs in, the server creates one of these documents
 * and sends a random session token to the browser in an HTTP-only cookie.
 * The browser never sees the database record, and the database never stores
 * the raw cookie value — only its SHA-256 hash.
 *
 * MongoDB automatically deletes a session document after `expiresAt` (TTL index).
 */
const sessionSchema = new mongoose.Schema(
  {
    // SHA-256 hash of the random token that sits in the cookie.
    tokenHash: { type: String, required: true, unique: true, index: true },
    // Which kind of account this session belongs to.
    role: { type: String, enum: ['student', 'admin'], required: true },
    // The User or Admin document this session is signed in as.
    account: { type: mongoose.Schema.Types.ObjectId, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } }
  },
  { timestamps: true }
);

export default mongoose.model('Session', sessionSchema);
