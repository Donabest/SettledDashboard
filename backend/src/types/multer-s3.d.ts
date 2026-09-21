import "multer";

declare global {
  namespace Express {
    namespace Multer {
      interface File {
        bucket: string;
        key: string;
        acl: string;
        contentType: string;
        contentDisposition: null | string;
        storageClass: string;
        serverSideEncryption: null | string;
        metadata: any;
        location: string; // The public URL of the file in S3
      }
    }
  }
}
