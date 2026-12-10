const express = require('express');
const { validateObjectId } = require('../middleware/validate');
const {
  createJob, listJobs, getJob, updateJob, deleteJob,
} = require('../controllers/jobController');

const router = express.Router();

router.route('/').get(listJobs).post(createJob);
router.route('/:id')
  .all(validateObjectId())
  .get(getJob)
  .put(updateJob)
  .delete(deleteJob);

module.exports = router;