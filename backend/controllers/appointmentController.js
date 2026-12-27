import Appointment from '../models/Appointment.js';
import { sendEventNotification } from './notificationController.js';

export const createAppointment = async (req, res, next) => {
  try {
    const {
      patient,
      concern,
      doctor = 'Dr. Bharathi (Homeopathic Doctor)',
      consultationMode = 'In-Clinic',
      date,
      time,
      notes = '',
      attachment = '',
      attachmentName = ''
    } = req.body;

    if (!patient || !patient.name || !patient.phone) {
      return res.status(400).json({ success: false, message: 'Patient name and phone are required.' });
    }

    if (!concern || !date || !time) {
      return res.status(400).json({ success: false, message: 'Concern, date, and time slot are required.' });
    }

    const isAdmin = req.user?.role === 'admin';
    const uniqueAppointmentId = `APT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`;

    const newAppointment = await Appointment.create({
      appointmentId: uniqueAppointmentId,
      user: req.user ? req.user._id : null,
      userId: req.user ? req.user._id.toString() : '',
      userEmail: req.user ? String(req.user.email || '').trim().toLowerCase() : String(patient.email || '').trim().toLowerCase(),
      patient,
      concern,
      doctor,
      consultationMode,
      date,
      time,
      status: isAdmin && req.body.status ? req.body.status : 'Pending',
      notes,
      attachment,
      attachmentName
    });

    // Trigger FCM real-time push notification for new consultation
    sendEventNotification({
      title: '📅 New Consultation Booked',
      message: `Appointment for ${newAppointment.patient?.name || 'Patient'} on ${newAppointment.date} at ${newAppointment.time}`,
      type: 'booking',
      link: '/admin/appointments',
      data: {
        appointmentId: String(newAppointment._id),
        patient: newAppointment.patient?.name || '',
        eventId: `appointment-${newAppointment._id}`
      }
    }).catch(err => console.warn('Appointment push notification error:', err?.message));

    res.status(201).json({
      success: true,
      message: 'Appointment scheduled successfully in MongoDB',
      data: newAppointment
    });
  } catch (error) {
    next(error);
  }
};

export const getMyAppointments = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required to view appointments.' });
    }

    const userEmail = (req.user.email || '').trim().toLowerCase();
    const query = {
      $or: [
        { user: req.user._id },
        { userId: req.user._id.toString() },
        ...(userEmail ? [{ userEmail }, { 'patient.email': userEmail }] : [])
      ]
    };

    const appointments = await Appointment.find(query).sort({ createdAt: -1 }).limit(100);
    res.status(200).json({
      success: true,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

export const getAllAppointments = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    if (req.query.date) {
      filter.date = req.query.date;
    }

    const appointments = await Appointment.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const query = isMongoId ? { _id: req.params.id } : { appointmentId: req.params.id };
    const appointment = await Appointment.findOneAndUpdate(
      query,
      { status },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    res.status(200).json({
      success: true,
      message: `Appointment status updated to ${status}`,
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

export const clearAllAppointments = async (req, res, next) => {
  try {
    const result = await Appointment.deleteMany({});
    res.status(200).json({
      success: true,
      message: 'All appointments cleared from Cloud database',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAppointment = async (req, res, next) => {
  try {
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const apt = await Appointment.findOneAndDelete(isMongoId ? { _id: req.params.id } : { appointmentId: req.params.id });
    if (!apt) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.status(200).json({ success: true, message: 'Appointment deleted successfully' });
  } catch (error) {
    next(error);
  }
};
