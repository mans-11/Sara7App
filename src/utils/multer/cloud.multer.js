import multer from "multer";


export const cloudFileUploadMulter = ({ validation = [], }) => {
    
    const storage = multer.diskStorage({});
    const fileFilter = (req, file, cb) => {
        if (validation.includes(file.mimetype)) {
            cb(null, true);
        } else {
            return cb(new Error("Invalid file Type"), false);
        }
        
    }
    return multer({ fileFilter, storage });
};
