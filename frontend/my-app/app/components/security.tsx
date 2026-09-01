import { prop } from "../utils/type";
import SettingsHeader from "../components/settingsHeader";

function security({ activeTab }: prop) {
  return (
    <>
      {activeTab === "Security" && (
        <div>
          <SettingsHeader
            title="Security"
            desc="The password will additionally protect from hacking"
          />
        </div>
      )}
    </>
  );
}

export default security;
