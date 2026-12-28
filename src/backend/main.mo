import Map "mo:core/Map";
import Principal "mo:core/Principal";

import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Expose "mo:caffeineai-oql/Expose";

import State "types/state";
import OqlLib "lib/oql";

import QsoApi "mixins/qso-api";
import AwardsApi "mixins/awards-api";
import DxccApi "mixins/dxcc-api";
import ContestApi "mixins/contest-api";
import QslApi "mixins/qsl-api";
import InventoryApi "mixins/inventory-api";
import ProfileApi "mixins/profile-api";
import BackupApi "mixins/backup-api";
import ApiDocMixin "mixins/api-doc";

actor {
  let accessControlState : AccessControl.AccessControlState;
  let userStates : Map.Map<Principal, State.UserState>;

  include MixinAuthorization(accessControlState);
  include MixinObjectStorage();

  include QsoApi(userStates, accessControlState);
  include AwardsApi(userStates, accessControlState);
  include DxccApi(userStates, accessControlState);
  include ContestApi(userStates, accessControlState);
  include QslApi(userStates, accessControlState);
  include InventoryApi(userStates, accessControlState);
  include ProfileApi(userStates, accessControlState);
  include BackupApi(userStates, accessControlState);

  include Expose({ entities = OqlLib.entities(userStates) });
  include ApiDocMixin();
};
