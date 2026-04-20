const mongoose = require('mongoose');

const AnalysisResultSchema = new mongoose.Schema(
  {
    username: {
      type:     String,
      required: true,
      lowercase: true,
      trim:     true,
      index:    true,
    },
    result: {
      username:    String,
      prediction:  { type: String, enum: ['Fake', 'Real'] },
      probability: { type: Number, min: 0, max: 1 },
      risk_level:  { type: String, enum: ['Low', 'Medium', 'High', 'Critical'] },
      details: {
        engagement_rate:       String,
        followers_ratio:       String,
        spam_bio:              Boolean,
        spam_comments:         Boolean,
        has_profile_pic:       Boolean,
        account_age:           String,
        low_engagement:        Boolean,
        suspicious_ratio:      Boolean,
        new_account:           Boolean,
        signals:               [String],
        profile_score:         Number,
        activity_score:        Number,
        follower_score:        Number,
        engagement_score:      Number,
        text_score:            Number,
        behavior_score:        Number,
        feature_model_score:   Number,
        activity_model_score:  Number,
        text_model_score:      Number,
        explanation:           [String],
      },
      analyzed_at:   String,
      model_version: String,
    },
    ip_hash: String,
  },
  {
    timestamps: true,
  }
);

/* TTL index — auto-delete cached results after 24 hours */
AnalysisResultSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });
AnalysisResultSchema.index({ username: 1, createdAt: -1 });

module.exports = mongoose.model('AnalysisResult', AnalysisResultSchema);
