import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const verifyGoogleToken = async (token) => {
  try {
    // First try verifying as a Google ID Token (JWT credential)
    try {
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.GOOGLE_CLIENT_ID
      });
      const payload = ticket.getPayload();
      return {
        success: true,
        data: {
          googleId: payload.sub,
          email: String(payload.email || '').trim().toLowerCase(),
          name: payload.name,
          profilePicture: payload.picture,
          emailVerified: Boolean(payload.email_verified)
        }
      };
    } catch {
      // Fallback: verify OAuth2 access_token directly with Google's userinfo endpoint
      const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!userInfoRes.ok) {
        return { success: false, message: 'Invalid Google token' };
      }
      const profile = await userInfoRes.json();
      if (!profile?.sub || !profile?.email) {
        return { success: false, message: 'Invalid Google profile' };
      }
      return {
        success: true,
        data: {
          googleId: profile.sub,
          email: String(profile.email).trim().toLowerCase(),
          name: profile.name || profile.given_name || profile.email.split('@')[0],
          profilePicture: profile.picture || '',
          emailVerified: Boolean(profile.email_verified)
        }
      };
    }
  } catch (error) {
    return {
      success: false,
      message: 'Invalid Google token'
    };
  }
};

export default { verifyGoogleToken };
