const { Storage } = require('@google-cloud/storage');
const fs = require('fs');
const path = require('path');

async function main() {
  try {
    const projectRoot = path.resolve(__dirname, '..');
    const svcPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || path.join(projectRoot, 'anbur-3f960-firebase-adminsdk-fbsvc-ba0c416d4f.json');
    if (!fs.existsSync(svcPath)) {
      console.error('Service account JSON not found at', svcPath);
      process.exit(2);
    }

    const gsJsonPath = path.join(projectRoot, 'android', 'app', 'google-services.json');
    if (!fs.existsSync(gsJsonPath)) {
      console.error('google-services.json not found at', gsJsonPath);
      process.exit(2);
    }

    const gsJson = JSON.parse(fs.readFileSync(gsJsonPath, 'utf8'));
    const bucketName = (gsJson && gsJson.project_info && gsJson.project_info.storage_bucket) || process.argv[2];
    if (!bucketName) {
      console.error('Could not determine storage bucket name from google-services.json');
      process.exit(2);
    }

    const apkPath = path.join(projectRoot, 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
    if (!fs.existsSync(apkPath)) {
      console.error('APK not found at', apkPath);
      process.exit(2);
    }

    console.log('Using service account:', svcPath);
    console.log('Target bucket:', bucketName);
    console.log('APK path:', apkPath);

    const storage = new Storage({ keyFilename: svcPath });
    const bucket = storage.bucket(bucketName);

    const [exists] = await bucket.exists();
    if (!exists) {
      console.error('Bucket does not exist or is not accessible:', bucketName);
      process.exit(3);
    }

    const destName = 'app-release.apk';
    console.log('Uploading... (this may take a while)');
    await bucket.upload(apkPath, { destination: destName, resumable: false });
    console.log('Upload complete:', destName);

    // Try to make the file public (may fail if uniform bucket-level access is enforced)
    try {
      await bucket.file(destName).makePublic();
      const publicUrl = `https://storage.googleapis.com/${bucketName}/${destName}`;
      console.log('Made public. Public URL:\n', publicUrl);
    } catch (err) {
      console.warn('Could not make object public (may be blocked by bucket policy):', err.message);
    }

    // Always try to generate a signed URL (7 days)
    try {
      const [signedUrl] = await bucket.file(destName).getSignedUrl({
        action: 'read',
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
      });
      console.log('Signed URL (valid 7 days):\n', signedUrl);
    } catch (err) {
      console.warn('Could not generate signed URL:', err.message);
    }

    console.log('Done.');
  } catch (e) {
    console.error('Error during upload:', e && e.stack ? e.stack : e);
    process.exit(1);
  }
}

main();
