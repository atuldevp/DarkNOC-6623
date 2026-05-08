import { Route, Switch } from 'wouter';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { FaultPrediction } from './pages/FaultPrediction';
import { IncidentManagement } from './pages/IncidentManagement';
import { TrafficOptimization } from './pages/TrafficOptimization';
import { CustomerExperience } from './pages/CustomerExperience';
import { RCARemediation } from './pages/RCARemediation';
import { Architecture } from './pages/Architecture';
import { Outcomes } from './pages/Outcomes';
import { MumbaiCluster } from './pages/MumbaiCluster';
import { DataIntegration } from './pages/DataIntegration';
import { DemoGuide } from './pages/DemoGuide';
import { SiteExplorer } from './pages/SiteExplorer';
import { DataModel } from './pages/DataModel';

export default function App() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/fault-prediction" component={FaultPrediction} />
        <Route path="/incident-management" component={IncidentManagement} />
        <Route path="/traffic-optimization" component={TrafficOptimization} />
        <Route path="/customer-experience" component={CustomerExperience} />
        <Route path="/rca-remediation" component={RCARemediation} />
        <Route path="/architecture" component={Architecture} />
        <Route path="/outcomes" component={Outcomes} />
        <Route path="/city-cluster" component={MumbaiCluster} />
        <Route path="/data-integration" component={DataIntegration} />
        <Route path="/demo-guide" component={DemoGuide} />
        <Route path="/sites" component={SiteExplorer} />
        <Route path="/data-model" component={DataModel} />
      </Switch>
    </Layout>
  );
}
