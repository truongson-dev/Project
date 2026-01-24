const admin = require("firebase-admin");

const serviceAccount = require("./serviceAccountKey.json"); 
// tải file này từ Firebase Console > Project settings > Service accounts

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://eventpro-c13df-default-rtdb.firebaseio.com"
});

const db = admin.database();

async function seedAttendance() {
  const regSnap = await db.ref("registrations").once("value");
  const registrations = regSnap.val();

  if (!registrations) {
    console.log("Không có registrations");
    return;
  }

  const updates = {};

  Object.values(registrations).forEach(reg => {
    const eventId = reg.eventId;
    const studentUid = reg.studentId;

    if (!eventId || !studentUid) return;

    updates[`attendance/${eventId}/${studentUid}`] = {
      studentId: studentUid,
      checkIn: new Date().toISOString(),
      status: "on-time",
      score: 10
    };
  });

  await db.ref().update(updates);

  console.log("Seed attendance thành công");
}

seedAttendance();
