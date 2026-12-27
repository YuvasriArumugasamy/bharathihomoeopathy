import Prescription from '../models/Prescription.js';

export const createPrescription = async (req, res, next) => {
  try {
    const {
      prescriptionId,
      appointmentId,
      patient,
      diagnosis,
      remedies = [],
      dietRestrictions = '',
      followUpDate = '',
      notes = '',
      date = new Date().toISOString().slice(0, 10),
      doctor = 'Dr. Bharathi (B.H.M.S, M.D.)',
      doctorRegNo = 'HOM-TN-2016-8941',
      userId,
      userEmail
    } = req.body;

    if (!patient || !patient.name) {
      return res.status(400).json({ success: false, message: 'Patient name is required for prescription.' });
    }

    if (!diagnosis) {
      return res.status(400).json({ success: false, message: 'Clinical diagnosis is required.' });
    }

    const uniqueRxId = prescriptionId || `RX-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newPrescription = await Prescription.create({
      prescriptionId: uniqueRxId,
      appointmentId,
      user: userId && /^[0-9a-fA-F]{24}$/.test(String(userId)) ? userId : null,
      userId: userId || '',
      userEmail: String(userEmail || patient.email || '').trim().toLowerCase(),
      date,
      doctor,
      doctorRegNo,
      patient,
      diagnosis,
      remedies,
      dietRestrictions,
      followUpDate,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Prescription saved successfully in MongoDB',
      data: newPrescription
    });
  } catch (error) {
    next(error);
  }
};

export const getMyPrescriptions = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required to view prescriptions.' });
    }

    const userEmail = (req.user.email || '').trim().toLowerCase();
    const query = {
      $or: [
        { user: req.user._id },
        { userId: req.user._id.toString() },
        ...(userEmail ? [{ userEmail }, { 'patient.email': userEmail }] : [])
      ]
    };

    const prescriptions = await Prescription.find(query).sort({ createdAt: -1 }).limit(100);
    res.status(200).json({
      success: true,
      data: prescriptions
    });
  } catch (error) {
    next(error);
  }
};

export const getAllPrescriptions = async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: prescriptions
    });
  } catch (error) {
    next(error);
  }
};

export const getPrescriptionById = async (req, res, next) => {
  try {
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const query = isMongoId ? { _id: req.params.id } : { prescriptionId: req.params.id };
    const prescription = await Prescription.findOne(query);

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription record not found' });
    }

    const userEmail = String(req.user.email || '').trim().toLowerCase();
    const isOwner =
      (prescription.user && prescription.user.toString() === req.user._id.toString()) ||
      (prescription.userId && prescription.userId === req.user._id.toString()) ||
      (userEmail && (
        String(prescription.userEmail || '').trim().toLowerCase() === userEmail ||
        String(prescription.patient?.email || '').trim().toLowerCase() === userEmail
      ));
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.status(200).json({
      success: true,
      data: prescription
    });
  } catch (error) {
    next(error);
  }
};
