import { prop } from "../utils/type";
import SettingsHeader from "../components/settingsHeader";
import PasswordInput from "./ui/passwordInput";

function securitySetting({ activeTab }: prop) {
  return (
    <>
      {activeTab === "Security" && (
        <div>
          <SettingsHeader
            title="Security"
            desc="Update password for enhanced account security"
          />
          <div className="flex flex-col space-y-4 mt-4">
            <PasswordInput label="Current Password" />
            <PasswordInput label="New Password" />
            <PasswordInput label="Confirm Password" />
          </div>
        </div>
      )}
    </>
  );
}

export default securitySetting;
